import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const checkout = mkdtempSync(join(tmpdir(), 'agent-eval-pack-release-clean-'));
try {
  execFileSync('git', ['clone', '--quiet', '--no-hardlinks', '.', checkout], { stdio: 'inherit' });
  execFileSync('npm', ['run', 'release:check'], { cwd: checkout, stdio: 'inherit' });
  const status = execFileSync('git', ['status', '--porcelain'], { cwd: checkout, encoding: 'utf8' });
  if (status !== '') {
    throw new Error(`release:check left the checkout dirty:\n${status}`);
  }
} finally {
  rmSync(checkout, { recursive: true, force: true });
}
