const fs = require('fs');
const execSync = require('child_process').execSync;

function fix() {
  try {
    const res = execSync('npx tsc --noEmit', { encoding: 'utf8', stdio: 'pipe' });
  } catch (err) {
    const lines = err.stdout.split('\n');
    for (const line of lines) {
      console.log(line);
      // I can manually parse or just use generic regex.
    }
  }
}
fix();
