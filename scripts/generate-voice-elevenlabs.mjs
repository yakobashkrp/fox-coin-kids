import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { voiceScript } from "../src/core/data/script.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "public/audio/voice");

async function credentials() {
  // Windows может добавить BOM перед именем первой переменной.
  const source = await readFile(join(root, ".env.local"), "utf8");
  const env = parseEnv(source.trimStart());
  const apiKey = env.ELEVENLABS_API_KEY?.trim();
  const voiceId = env.ELEVENLABS_VOICE_ID?.trim();
  if (!apiKey || !voiceId) {
    throw new Error(
      "Заполните ELEVENLABS_API_KEY и ELEVENLABS_VOICE_ID в .env.local",
    );
  }
  return { apiKey, voices: {
    fox: voiceId,
    shopkeeper: env.ELEVENLABS_VOICE_SHOPKEEPER?.trim() || voiceId,
    customer: env.ELEVENLABS_VOICE_CUSTOMER?.trim() || voiceId,
  } };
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
        stability: 0.45,
        similarity_boost: 0.75,
        style: 0.35,
        use_speaker_boost: true,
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
  const args = process.argv.slice(2);
  const mode = args[0];
  if (args.length > 1 || ![undefined, "--test", "--force"].includes(mode)) {
    throw new Error("Укажите только --test, --force или запустите без флагов");
  }
  const speakers = {};
  const files = Object.entries(voiceScript(speakers)).filter(([name]) =>
    mode === "--test"
      ? name === "welcome.mp3"
      : mode === "--force" || !existsSync(join(output, name)),
  );
  if (!files.length) {
    if (mode === "--test") throw new Error("Нет реплики welcome");
    return console.log("Все записи на месте. Расход 0 символов.");
  }
  const { apiKey, voices } = await credentials();
  const recordings = new Map();
  let characters = 0;
  for (const [name, text] of files) {
    if (!/^[\w-]+\.mp3$/.test(name) || !text.trim() || /[{}]/.test(text)) {
      throw new Error(`Проверьте имя или текст реплики ${name}`);
    }
  }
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
    if (mode === "--test" && data.length <= 10 * 1024) {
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
