import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(__dirname, "..");
const isWindows = process.platform === "win32";
const APP_ID = "com.royal_kalyan.main";
const MAIN_ACTIVITY = `${APP_ID}/com.royal_kalyan.royal_kalyan.MainActivity`;

const command = process.argv[2];

function exists(filePath) {
  return Boolean(filePath) && fs.existsSync(filePath);
}

function readSdkDirFromLocalProperties() {
  const localPropsPath = path.join(projectDir, "local.properties");
  if (!exists(localPropsPath)) return undefined;

  const content = fs.readFileSync(localPropsPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (!line.startsWith("sdk.dir=")) continue;
    const rawValue = line.slice("sdk.dir=".length).trim();
    return rawValue
      .replace(/\\:/g, ":")
      .replace(/\\\\/g, "\\");
  }
  return undefined;
}

function resolveAndroidHome() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    readSdkDirFromLocalProperties(),
    path.join(os.homedir(), "Library", "Android", "sdk"),
    path.join(os.homedir(), "Android", "Sdk"),
    process.env.LOCALAPPDATA
      ? path.join(process.env.LOCALAPPDATA, "Android", "Sdk")
      : undefined,
  ];
  return candidates.find((candidate) => candidate && exists(candidate));
}

function hasJavaBin(javaHome) {
  if (!javaHome) return false;
  const javaBin = isWindows ? "java.exe" : "java";
  return exists(path.join(javaHome, "bin", javaBin));
}

function resolveJavaHome() {
  if (hasJavaBin(process.env.JAVA_HOME)) {
    return process.env.JAVA_HOME;
  }

  const candidates = [
    "/Applications/Android Studio.app/Contents/jbr/Contents/Home",
    path.join(
      os.homedir(),
      "Applications",
      "Android Studio.app",
      "Contents",
      "jbr",
      "Contents",
      "Home",
    ),
    "/opt/android-studio/jbr",
    path.join(os.homedir(), "android-studio", "jbr"),
    "C:\\Program Files\\Android\\Android Studio\\jbr",
  ];
  return candidates.find(hasJavaBin);
}

function buildEnv() {
  const env = { ...process.env };
  const androidHome = resolveAndroidHome();
  const javaHome = resolveJavaHome();

  if (androidHome) {
    env.ANDROID_HOME = androidHome;
    env.ANDROID_SDK_ROOT = androidHome;
  }
  if (javaHome) {
    env.JAVA_HOME = javaHome;
    env.PATH = `${path.join(javaHome, "bin")}${path.delimiter}${env.PATH ?? ""}`;
  }

  return { env, androidHome };
}

function runGradle(tasks, env) {
  const gradlew = isWindows ? "gradlew.bat" : "./gradlew";
  const result = spawnSync(gradlew, tasks, {
    cwd: projectDir,
    env,
    stdio: "inherit",
    shell: isWindows,
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function resolveTool(androidHome, relativePath, fallbackName) {
  if (androidHome) {
    const candidate = path.join(androidHome, relativePath);
    if (exists(candidate)) return candidate;
  }
  return fallbackName;
}

function getOnlineDevices(adbBin, env) {
  const result = spawnSync(adbBin, ["devices"], {
    cwd: projectDir,
    env,
    encoding: "utf8",
  });
  if (result.error || result.status !== 0) {
    return { devices: [], error: result.error?.message ?? result.stderr?.trim() };
  }

  const devices = result.stdout
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/\s+/))
    .filter(([, state]) => state === "device")
    .map(([serial]) => serial);

  return { devices, error: undefined };
}

function listAvds(emulatorBin, env) {
  const result = spawnSync(emulatorBin, ["-list-avds"], {
    cwd: projectDir,
    env,
    encoding: "utf8",
  });
  if (result.error || result.status !== 0) return [];
  return result.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function runDev(env, androidHome) {
  const adbBin = resolveTool(
    androidHome,
    path.join("platform-tools", isWindows ? "adb.exe" : "adb"),
    "adb",
  );
  const emulatorBin = resolveTool(
    androidHome,
    path.join("emulator", isWindows ? "emulator.exe" : "emulator"),
    "emulator",
  );

  const { devices, error } = getOnlineDevices(adbBin, env);
  if (error) {
    console.error(`Failed to run adb: ${error}`);
    process.exit(1);
  }
  if (devices.length === 0) {
    const avds = listAvds(emulatorBin, env);
    console.error(
      "No Android device or emulator connected. Start an emulator or connect a device via USB, then re-run `pnpm android`.",
    );
    if (avds.length > 0) {
      console.error(`Available emulators:\n  - ${avds.join("\n  - ")}`);
    }
    process.exit(1);
  }

  const serial = env.ANDROID_SERIAL ?? devices[0];
  const adbArgsPrefix = serial ? ["-s", serial] : [];

  console.log(`Installing debug APK on ${serial}...`);
  runGradle(["installDebug"], { ...env, ANDROID_SERIAL: serial });

  console.log(`Launching ${MAIN_ACTIVITY}...`);
  const launch = spawnSync(
    adbBin,
    [...adbArgsPrefix, "shell", "am", "start", "-n", MAIN_ACTIVITY],
    {
      cwd: projectDir,
      env,
      stdio: "inherit",
    },
  );
  if (launch.status !== 0) {
    process.exit(launch.status ?? 1);
  }

  let pid = "";
  for (let i = 0; i < 10; i++) {
    const pidResult = spawnSync(
      adbBin,
      [...adbArgsPrefix, "shell", "pidof", APP_ID],
      { cwd: projectDir, env, encoding: "utf8" },
    );
    pid = pidResult.stdout?.trim().split(/\s+/)[0] ?? "";
    if (pid) break;
    sleepSync(300);
  }

  const logcatArgs = pid
    ? [...adbArgsPrefix, "logcat", `--pid=${pid}`]
    : [...adbArgsPrefix, "logcat"];

  console.log(
    pid
      ? `Streaming logcat for ${APP_ID} (pid ${pid}). Press Ctrl+C to stop.`
      : `Streaming logcat on ${serial}. Press Ctrl+C to stop.`,
  );

  const logcat = spawn(adbBin, logcatArgs, {
    cwd: projectDir,
    env,
    stdio: "inherit",
  });

  const forwardSignal = (signal) => {
    if (!logcat.killed) {
      logcat.kill(signal);
    }
  };
  process.on("SIGINT", () => forwardSignal("SIGINT"));
  process.on("SIGTERM", () => forwardSignal("SIGTERM"));

  logcat.on("exit", (code, signal) => {
    if (signal === "SIGINT" || signal === "SIGTERM") {
      process.exit(0);
    }
    process.exit(code ?? 0);
  });
}

const { env, androidHome } = buildEnv();

switch (command) {
  case "dev":
    runDev(env, androidHome);
    break;
  case "build":
    runGradle(["assembleDebug"], env);
    break;
  case "build:release":
    runGradle(["assembleRelease"], env);
    break;
  case "bundle":
    runGradle(["bundleRelease"], env);
    break;
  case "lint":
    runGradle(["lintDebug"], env);
    break;
  case "test":
    runGradle(["testDebugUnitTest"], env);
    break;
  case "clean":
    runGradle(["clean"], env);
    break;
  default:
    console.error(
      "Usage: node scripts/android.mjs <dev|build|build:release|bundle|lint|test|clean>",
    );
    process.exit(1);
}

