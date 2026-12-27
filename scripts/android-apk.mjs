import { existsSync, mkdirSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const windows = process.platform === "win32";
const env = { ...process.env };
if (windows) {
  const jbr = join(env.ProgramFiles, "Android", "Android Studio", "jbr");
  if (existsSync(join(jbr, "bin", "javac.exe"))) env.JAVA_HOME = jbr;
}
const result = spawnSync(windows ? "cmd.exe" : "./gradlew",
  windows ? ["/d", "/c", "gradlew.bat", "assembleDebug"] : ["assembleDebug"], {
  cwd: "android", env, stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
mkdirSync("release", { recursive: true });
copyFileSync("android/app/build/outputs/apk/debug/app-debug.apk", "release/fox-coin-kids.apk");
