import fs from 'fs/promises';
import path from 'path';
import pc from 'picocolors';
import ignore, { Ignore } from 'ignore';

export interface TreeOptions {
  level: number;
  copy: boolean;
}

export interface TreeState {
  dirs: number;
  files: number;
  plainOutput: string; // Only stored in memory if --copy is true
}

export type IgnoreStack = { ig: Ignore; dirPath: string }[];

// Checks a path against all active ignore rules in the stack
function isIgnored(targetPath: string, isDir: boolean, ignoreStack: IgnoreStack): boolean {
  for (const ctx of ignoreStack) {
    const relativeToGitignore = path.relative(ctx.dirPath, targetPath);
    
    // Skip if path is outside the gitignore's jurisdiction
    if (relativeToGitignore.startsWith('..')) continue;

    // 'ignore' package requires a trailing slash to correctly identify directories
    const checkPath = isDir ? `${relativeToGitignore}/` : relativeToGitignore;
    if (ctx.ig.ignores(checkPath)) return true;
  }
  return false;
}

export async function walkTree(
  currentPath: string,
  ignoreStack: IgnoreStack,
  options: TreeOptions,
  state: TreeState,
  currentDepth: number = 0,
  prefix: string = ''
) {
  if (currentDepth >= options.level) return;

  // 1. Dynamic Nested .gitignore Loading
  let currentIgnores = [...ignoreStack];
  try {
    const gitignorePath = path.join(currentPath, '.gitignore');
    const content = await fs.readFile(gitignorePath, 'utf8');
    const localIg = ignore().add(content);
    currentIgnores.push({ ig: localIg, dirPath: currentPath });
  } catch (e) { 
    // Silently continue if no local .gitignore exists
  }

  // 2. Read Directory Safely
  let dirents;
  try {
    dirents = await fs.readdir(currentPath, { withFileTypes: true });
  } catch (e: any) {
    const errStr = `${prefix}${pc.red(`[Error reading dir: ${e.message}]`)}\n`;
    process.stdout.write(errStr);
    if (options.copy) state.plainOutput += `${prefix}[Error: ${e.message}]\n`;
    return;
  }

  // 3. Filter & Sort (Directories First)
  const filtered = dirents
    .filter(dirent => !isIgnored(path.join(currentPath, dirent.name), dirent.isDirectory(), currentIgnores))
    .sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  // 4. Stream to Output (Memory Efficient!)
  for (let i = 0; i < filtered.length; i++) {
    const dirent = filtered[i];
    const isLast = i === filtered.length - 1;
    const marker = isLast ? '└── ' : '├── ';
    const nextPrefix = prefix + (isLast ? '    ' : '│   ');

    if (dirent.isDirectory()) {
      state.dirs++;
      process.stdout.write(`${prefix}${marker}${pc.cyan(pc.bold(dirent.name))}\n`);
      if (options.copy) state.plainOutput += `${prefix}${marker}${dirent.name}\n`;

      // Recurse into subdirectory
      await walkTree(
        path.join(currentPath, dirent.name), currentIgnores, options, state, currentDepth + 1, nextPrefix
      );
    } else {
      state.files++;
      process.stdout.write(`${prefix}${marker}${pc.green(dirent.name)}\n`);
      if (options.copy) state.plainOutput += `${prefix}${marker}${dirent.name}\n`;
    }
  }
}
