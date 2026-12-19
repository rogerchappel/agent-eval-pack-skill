import { execFileSync } from 'node:child_process';
import { lstatSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';

const tempRoot = realpathSync(tmpdir());
const checkout = mkdtempSync(join(tempRoot, 'agent-eval-pack-release-clean-'));
const ownedCheckout = realpathSync(checkout);

function removeOwnedCheckout() {
  const relativePath = relative(tempRoot, checkout);
  if (relativePath === '' || relativePath === '..' || relativePath.startsWith(`..${sep}`)) {
    throw new Error(`Refusing to clean checkout outside the temporary root: ${checkout}`);
  }

  let current;
  try {
    current = lstatSync(checkout);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  if (!current.isDirectory() || current.isSymbolicLink()) {
    throw new Error(`Refusing to clean replaced checkout path: ${checkout}`);
  }

  const currentRealPath = realpathSync(checkout);
  if (currentRealPath !== ownedCheckout || relative(tempRoot, currentRealPath).startsWith(`..${sep}`)) {
    throw new Error(`Refusing to clean checkout whose identity changed: ${checkout}`);
  }
  rmSync(checkout, { recursive: true, force: false });
}

try {
  execFileSync('git', ['clone', '--quiet', '--no-hardlinks', '.', checkout], { stdio: 'inherit' });
  execFileSync('npm', ['run', 'release:check'], { cwd: checkout, stdio: 'inherit' });
  const status = execFileSync('git', ['status', '--porcelain'], { cwd: checkout, encoding: 'utf8' });
  if (status !== '') {
    throw new Error(`release:check left the checkout dirty:\n${status}`);
  }
} finally {
  removeOwnedCheckout();
}
