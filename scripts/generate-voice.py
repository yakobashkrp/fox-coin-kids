"""Генерация MP3 из AUDIO_SCRIPT. Запуск из проекта: npm run generate:voice."""

import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/audio/voice"
CACHE = ROOT / "node_modules/.cache"
LIBS = CACHE / f"silero-{sys.implementation.cache_tag}"
MODEL = CACHE / "v5_4_ru.pt"
MODEL_SHA256 = "10642dda88b3e2dd1685bf974253447bcf3c95333213d3e34f516ceab85580cc"
VOICE = "baya"


def load_script():
    # Node читает TypeScript напрямую, без разбора исходника регулярными выражениями.
    data = subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "--eval",
         "import {voiceScript} from './src/core/data/script.ts';"
         "console.log(JSON.stringify(voiceScript()));"],
        cwd=ROOT,
    )
    files = json.loads(data)
    for name, text in files.items():
        if Path(name).name != name or not text.strip() or "{" in text:
            raise ValueError(f"Проверьте имя или шаблон реплики {name}")
    return files


def load_model():
    # Зависимости остаются в кеше проекта, системный Python не меняется.
    if not (LIBS / "torch").is_dir():
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "--target", str(LIBS),
             "torch==2.16.0", "imageio-ffmpeg==0.8.2", "numpy"], check=True,
        )
    sys.path.insert(0, str(LIBS))
    import torch

    if not MODEL.exists():
        url = "https://models.silero.ai/models/tts/ru/" + MODEL.name
        with tempfile.TemporaryDirectory(dir=CACHE) as folder:
            tmp = Path(folder) / MODEL.name
            urllib.request.urlretrieve(url, tmp)
            tmp.replace(MODEL)
    with MODEL.open("rb") as source:
        if hashlib.file_digest(source, "sha256").hexdigest() != MODEL_SHA256:
            raise ValueError(f"Не совпала контрольная сумма {MODEL}")
    torch.set_num_threads(4)
    torch.manual_seed(42)
    return torch.package.PackageImporter(str(MODEL)).load_pickle("tts_models", "model")


def generate(files):
    model = load_model()
    import imageio_ffmpeg

    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    recordings = {}
    # При сбое синтеза сохраняем предыдущий комплект целиком.
    with tempfile.TemporaryDirectory(dir=CACHE) as folder:
        for name, text in files.items():
            if text in recordings:
                continue
            path = Path(folder) / name
            # Silero произносит раздельные «а» как лишние слоги.
            spoken = text.replace("Ура-а-а!", "Ура!")
            audio = model.apply_tts(text=spoken, speaker=VOICE, sample_rate=24000)
            peak = audio.abs().max().item()
            if not 0.001 < peak < 10:
                raise ValueError(f"Проверьте уровень сигнала: {name}")
            # Немного поднимаем голос и замедляем речь на 5%.
            subprocess.run(
                [ffmpeg, "-v", "error", "-f", "f32le", "-ar", "24000", "-i", "-",
                 "-af", "asetrate=25200,aresample=24000,atempo=0.905,apad=pad_dur=0.08",
                 "-b:a", "80k", str(path)],
                input=(audio * (0.78 / peak)).numpy().tobytes(), check=True,
            )
            if path.stat().st_size <= 2048:
                raise ValueError(f"Слишком короткий MP3: {name}")
            recordings[text] = path
            print(name, path.stat().st_size, flush=True)
        OUTPUT.mkdir(parents=True, exist_ok=True)
        for name, text in files.items():
            tmp = Path(folder) / "voice.tmp"
            tmp.write_bytes(recordings[text].read_bytes())
            tmp.replace(OUTPUT / name)
    print(f"Silero {MODEL.stem} / {VOICE}: {len(files)} MP3")


if __name__ == "__main__":
    generate(load_script())
