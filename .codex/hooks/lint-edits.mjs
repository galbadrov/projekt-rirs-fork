import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const input = JSON.parse(readFileSync(0, 'utf8'));
const patch = input.tool_input?.command ?? '';
const edited = new Set();

for (const [, file] of patch.matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)\r?$/gm)) {
  const fullPath = resolve(input.cwd ?? root, file);
  const fromRoot = relative(root, fullPath).split(sep).join('/');
  if (!/^(?:backend\/(?:src|test)|frontend\/src)\/.+\.tsx?$/.test(fromRoot)) continue;
  if (fromRoot.startsWith('backend/src/generated/') || !existsSync(fullPath)) continue;
  const fromRealRoot = relative(realpathSync(root), realpathSync(fullPath));
  if (isAbsolute(fromRealRoot) || fromRealRoot.split(sep).join('/') !== fromRoot) continue;
  edited.add(fromRoot);
}

const messages = [];
for (const project of ['backend', 'frontend']) {
  const cwd = resolve(root, project);
  const files = [...edited]
    .filter((file) => file.startsWith(project + '/'))
    .map((file) => relative(cwd, resolve(root, file)));
  if (!files.length) continue;

  const eslint = resolve(cwd, 'node_modules/eslint/bin/eslint.js');
  if (!existsSync(eslint)) {
    messages.push(`${project}: izvedi npm ci --prefix ${project} za zagon ESLinta.`);
    continue;
  }

  const result = spawnSync(process.execPath, [eslint, '--', ...files], {
    cwd,
    encoding: 'utf8',
    timeout: 10_000,
  });
  if (result.status !== 0) {
    messages.push([`${project}: ESLint ni uspel.`, result.stdout, result.stderr, result.error?.message]
      .filter(Boolean).join('\n'));
  }
}

if (messages.length) {
  console.log(JSON.stringify({
    systemMessage: 'ESLint je pri urejenih datotekah zaznal težavo.',
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: messages.join('\n\n'),
    },
  }));
}
