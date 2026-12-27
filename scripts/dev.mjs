import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npx.cmd' : 'npx';

const processes = [
  spawn(npmCmd, ['tsx', 'watch', 'src/server/index.ts'], {
    stdio: 'inherit',
    shell: isWindows,
  }),
  spawn(npmCmd, ['vite'], {
    stdio: 'inherit',
    shell: isWindows,
  }),
];

function shutdown(signal = 'SIGTERM') {
  for (const proc of processes) {
    if (!proc.killed) {
      proc.kill(signal);
    }
  }
}

process.on('SIGINT', () => {
  shutdown('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
  process.exit(0);
});

for (const proc of processes) {
  proc.on('exit', (code) => {
    if (code !== null && code !== 0) {
      shutdown('SIGTERM');
      process.exit(code);
    }
  });
}
