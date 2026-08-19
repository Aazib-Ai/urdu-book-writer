#!/usr/bin/env node

/**
 * Automates launching the Android emulator (if not already running)
 * and starting the Urdu Book Writer app on Android with Expo.
 *
 * Usage:
 *   pnpm dev
 *   pnpm android
 *   node scripts/run-android.js [--avd <name>] [--clear] [--go] [--dev-client]
 */

const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Potential Android SDK paths (prioritizing explicit E:\Sdk)
const CANDIDATE_SDK_PATHS = [
  'E:\\Sdk',
  process.env.ANDROID_HOME,
  process.env.ANDROID_SDK_ROOT,
  path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk'),
  'C:\\Android\\Sdk',
  'D:\\Sdk',
  'D:\\Android\\Sdk',
].filter(Boolean);

function findAndroidSdk() {
  for (const candidate of CANDIDATE_SDK_PATHS) {
    if (fs.existsSync(candidate)) {
      const emulatorPath = path.join(
        candidate,
        'emulator',
        process.platform === 'win32' ? 'emulator.exe' : 'emulator'
      );
      const adbPath = path.join(
        candidate,
        'platform-tools',
        process.platform === 'win32' ? 'adb.exe' : 'adb'
      );
      if (fs.existsSync(emulatorPath) || fs.existsSync(adbPath)) {
        return {
          sdkDir: candidate,
          emulator: fs.existsSync(emulatorPath) ? emulatorPath : 'emulator',
          adb: fs.existsSync(adbPath) ? adbPath : 'adb',
        };
      }
    }
  }

  // Fallback to system PATH
  return {
    sdkDir: process.env.ANDROID_HOME || null,
    emulator: 'emulator',
    adb: 'adb',
  };
}

function setupEnvironment(sdkInfo) {
  if (sdkInfo.sdkDir) {
    process.env.ANDROID_HOME = sdkInfo.sdkDir;
    process.env.ANDROID_SDK_ROOT = sdkInfo.sdkDir;

    const emulatorDir = path.join(sdkInfo.sdkDir, 'emulator');
    const platformToolsDir = path.join(sdkInfo.sdkDir, 'platform-tools');
    const cmdlineToolsDir = path.join(sdkInfo.sdkDir, 'cmdline-tools', 'latest', 'bin');

    const pathSeparator = path.delimiter;
    const pathsToAdd = [emulatorDir, platformToolsDir, cmdlineToolsDir].filter(fs.existsSync);

    process.env.PATH = [...pathsToAdd, process.env.PATH].join(pathSeparator);
  }
}

function getRunningDevices(adbPath) {
  try {
    const output = execFileSync(adbPath, ['devices'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const lines = output.split(/\r?\n/).slice(1);
    const devices = [];

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        devices.push({ id: parts[0], state: parts[1] });
      }
    }
    return devices;
  } catch {
    return [];
  }
}

function getAvailableAvds(emulatorPath) {
  try {
    const output = execFileSync(emulatorPath, ['-list-avds'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return output
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForBootCompleted(adbPath, timeoutSec = 120) {
  const startTime = Date.now();
  process.stdout.write('⏳ Waiting for Android system to boot');

  while (Date.now() - startTime < timeoutSec * 1000) {
    try {
      const res = execFileSync(adbPath, ['shell', 'getprop', 'sys.boot_completed'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 5000,
      }).trim();

      if (res === '1') {
        process.stdout.write(' ✅ Done!\n');
        return true;
      }
    } catch {
      // ADB command might fail while emulator is initialising
    }

    process.stdout.write('.');
    await sleep(2500);
  }

  process.stdout.write('\n');
  return false;
}

async function launchEmulatorIfNeeded(sdkInfo, targetAvd) {
  const devices = getRunningDevices(sdkInfo.adb);
  const activeDevice = devices.find((d) => d.state === 'device');

  if (activeDevice) {
    console.log(`📱 Active Android device/emulator already detected: ${activeDevice.id}`);
    return activeDevice;
  }

  const avds = getAvailableAvds(sdkInfo.emulator);
  if (avds.length === 0) {
    console.warn('⚠️ No Android Virtual Devices (AVDs) found.');
    console.log('Please create an AVD in Android Studio Device Manager.');
    return null;
  }

  const selectedAvd = targetAvd || (avds.includes('Pixel_6a') ? 'Pixel_6a' : avds[0]);
  console.log(`🚀 Starting Android emulator (${selectedAvd})...`);

  // Start emulator as a background/detached process
  const emulatorProcess = spawn(sdkInfo.emulator, ['-avd', selectedAvd], {
    detached: true,
    stdio: 'ignore',
    env: process.env,
  });
  emulatorProcess.unref();

  console.log('⏳ Waiting for emulator connection...');
  try {
    execFileSync(sdkInfo.adb, ['wait-for-device'], { stdio: 'ignore', timeout: 45000 });
  } catch {
    console.warn('⚠️ ADB wait-for-device timed out; checking boot status directly...');
  }

  const isBooted = await waitForBootCompleted(sdkInfo.adb);
  if (!isBooted) {
    console.warn('⚠️ Timed out waiting for boot completion. Launching Expo app anyway...');
  }

  return { id: selectedAvd, state: 'device' };
}

async function main() {
  const args = process.argv.slice(2);
  let targetAvd = null;
  const expoArgs = ['start', '--android'];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--avd' && args[i + 1]) {
      targetAvd = args[i + 1];
      i++;
    } else if (args[i] === '--clear' || args[i] === '-c') {
      expoArgs.push('--clear');
    } else if (args[i] === '--go' || args[i] === '-g') {
      expoArgs.push('--go');
    } else if (args[i] === '--dev-client' || args[i] === '-d') {
      expoArgs.push('--dev-client');
    } else if (args[i] === '--port' || args[i] === '-p') {
      if (args[i + 1]) {
        expoArgs.push('--port', args[i + 1]);
        i++;
      }
    } else {
      expoArgs.push(args[i]);
    }
  }

  console.log('🔍 Checking Android SDK & emulator...');
  const sdkInfo = findAndroidSdk();
  if (sdkInfo.sdkDir) {
    console.log(`📂 Android SDK detected at: ${sdkInfo.sdkDir}`);
  }
  setupEnvironment(sdkInfo);

  await launchEmulatorIfNeeded(sdkInfo, targetAvd);

  console.log(`\n🚀 Launching Expo app with: npx expo ${expoArgs.join(' ')}\n`);

  const expoCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const child = spawn(expoCommand, ['expo', ...expoArgs], {
    stdio: 'inherit',
    env: process.env,
    shell: true,
  });

  child.on('exit', (code) => {
    process.exit(code || 0);
  });
}

main().catch((err) => {
  console.error('❌ Error starting emulator and app:', err);
  process.exit(1);
});
