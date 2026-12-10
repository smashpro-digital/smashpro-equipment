// Workwear release rehearsal: builds the public development-stage variant into
// dist-workwear-rehearsal/ and runs the release-mode artifact checks against it.
// The rehearsal output is for validation and review only. It is never deployed:
// the deploy workflow uploads dist/ from the normal (held) build.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const env = { ...process.env, SP_WORKWEAR_REHEARSAL: '1' };
const out = 'dist-workwear-rehearsal';
rmSync(out, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });

function run(command, args) {
  const result = spawnSync(command, args, { env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('npx', ['vite', 'build', '--configLoader', 'runner']);
run('node', ['scripts/check-passport-artifacts.mjs', out]);
console.log(`Workwear release rehearsal passed: ${out}/ (not deployable).`);
