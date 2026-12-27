import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs, parseEnv } from "node:util";
import { voiceScript } from "../src/core/data/script.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "public/audio/voice");

async function credentials(dryRun) {
  const path = join(root, ".env.local");
  if (dryRun && !existsSync(path)) {
    console.log("Без .env.local расчёт предполагает три разных голоса.");
    return {
      voices: { fox: "fox", shopkeeper: "shopkeeper", customer: "customer" },
    };
  }
  // Windows может добавить BOM перед именем первой переменной.
  const source = await readFile(path, "utf8");
  const env = parseEnv(source.trimStart());
  const apiKey = env.ELEVENLABS_API_KEY?.trim();
  const voiceId = env.ELEVENLABS_VOICE_ID?.trim();
  if (!dryRun && (!apiKey || !voiceId)) {
    throw new Error(
      "Заполните ELEVENLABS_API_KEY и ELEVENLABS_VOICE_ID в .env.local",
    );
  }
  return {
    apiKey,
    voices: {
      fox: voiceId,
      shopkeeper: env.ELEVENLABS_VOICE_SHOPKEEPER?.trim() || voiceId,
      customer: env.ELEVENLABS_VOICE_CUSTOMER?.trim() || voiceId,
    },
  };
}

async function synthesize(text, { apiKey, voiceId }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(60000),
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.6,
        similarity_boost: 0.75,
        style: 0,
        use_speaker_boost: true,
        speed: 0.93,
      },
    }),
  });
  if (!response.ok) {
    // В сообщении сервиса могут быть конфиденциальные данные.
    const body = await response.json().catch(() => null);
    const code = body?.detail?.status;
    const reason = /^[a-z_]+$/.test(code ?? "") ? ` (${code})` : "";
    throw new Error(`ElevenLabs HTTP ${response.status}${reason}`);
  }
  console.log("character-cost", response.headers.get("character-cost"));
  const data = Buffer.from(await response.arrayBuffer());
  const isMp3 =
    data.toString("ascii", 0, 3) === "ID3" ||
    (data[0] === 0xff && (data[1] & 0xe0) === 0xe0);
  if (!isMp3 || data.length < 1024) throw new Error("Получен некорректный MP3");
  return data;
}

async function save(name, data) {
  const target = join(output, name);
  const temporary = `${target}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, data);
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function main() {
  const { values: opts } = parseArgs({
    options: {
      test: { type: "boolean" },
      force: { type: "boolean" },
      only: { type: "string", multiple: true },
      speaker: { type: "string" },
      "dry-run": { type: "boolean" },
    },
  });
  if (opts.test && (opts.force || opts.only || opts.speaker !== undefined)) {
    throw new Error("--test можно сочетать только с --dry-run");
  }
  const speakers = {};
  // Словарь ударений применяется в voiceScript только к тексту для записи.
  const script = voiceScript(speakers);
  if (
    opts.speaker !== undefined &&
    !Object.values(speakers).includes(opts.speaker)
  )
    throw new Error("Укажите fox, shopkeeper или customer");
  const only = new Set(
    opts.only
      ?.flatMap((value) => value.split(","))
      .map((name) => name.trim().replace(/\.mp3$/, "") + ".mp3"),
  );
  for (const name of only) {
    if (!Object.hasOwn(script, name)) throw new Error("Нет реплики " + name);
  }
  const files = Object.entries(script).filter(([name]) =>
    opts.test
      ? name === "welcome.mp3"
      : (!opts.speaker || speakers[name] === opts.speaker) &&
        (!only.size || only.has(name)) &&
        (opts.force || !existsSync(join(output, name))),
  );
  if (!files.length) {
    if (opts.test) throw new Error("Нет реплики welcome");
    return console.log("Все записи на месте. Расход 0 символов.");
  }
  const { apiKey, voices } = await credentials(opts["dry-run"]);
  const recordings = new Map();
  const planned = new Map();
  let characters = 0;
  for (const [name, text] of files) {
    if (!/^[\w-]+\.mp3$/.test(name) || !text.trim() || /[{}]/.test(text)) {
      throw new Error(`Проверьте имя или текст реплики ${name}`);
    }
    planned.set(
      JSON.stringify([voices[speakers[name]], text]),
      [...text].length,
    );
  }
  const total = [...planned.values()].reduce((sum, length) => sum + length, 0);
  console.log(
    `Файлов: ${files.length}, запросов: ${planned.size}, символов: ${total}`,
  );
  if (opts["dry-run"]) return;
  if (total > 8000) throw new Error("Превышен лимит 8000 символов");
  await mkdir(output, { recursive: true });
  for (const [index, [name, text]] of files.entries()) {
    console.log(`[${index + 1}/${files.length}] ${name}`);
    // Примеры для шаблонов совпадают с записями для одной монеты.
    const voiceId = voices[speakers[name] ?? "fox"];
    const key = JSON.stringify([voiceId, text]);
    if (!recordings.has(key)) {
      if (recordings.size) await pause(300);
      const data = await synthesize(text, { apiKey, voiceId });
      characters += [...text].length;
      recordings.set(key, data);
    }
    const data = recordings.get(key);
    console.log(
      `${data.length} байт, всего символов успешных запросов — ${characters}`,
    );
    if (
      (opts.test ||
        ["welcome.mp3", "shop_welcome.mp3", "cashier_right.mp3"].includes(
          name,
        )) &&
      data.length <= 10 * 1024
    ) {
      throw new Error(
        "Тестовая запись не превышает 10 КБ, прежний файл сохранён",
      );
    }
    await save(name, data);
  }
}

main().catch((error) => {
  console.error(error.cause?.code ?? error.message);
  process.exitCode = 1;
});
