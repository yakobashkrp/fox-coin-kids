"""Собирает архив из готовой PWA до публикации GitHub Pages."""

import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

owner, repo = os.environ["GITHUB_REPOSITORY"].split("/")
version = os.environ["GAME_VERSION"]
dist = Path("dist")
ota = dist / "ota"
ota.mkdir(exist_ok=True)
archive = ota / "bundle.zip"

with ZipFile(archive, "w", ZIP_DEFLATED) as bundle:
    for path in sorted(dist.rglob("*")):
        if ota not in path.parents and path.is_file():
            bundle.write(path, path.relative_to(dist).as_posix())
    bundle.getinfo("index.html")

with archive.open("rb") as stream:
    checksum = hashlib.file_digest(stream, "sha256").hexdigest()

manifest = {
    "version": version,
    "url": f"https://{owner.lower()}.github.io/{repo}/ota/bundle.zip",
    "builtAt": datetime.now(timezone.utc).isoformat(),
    "checksum": checksum,
}
(ota / "version.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
