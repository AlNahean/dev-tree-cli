#!/usr/bin/env node
import { program } from 'commander';
import path from 'path';
import clipboardy from 'clipboardy';
import pc from 'picocolors';
import ignore from 'ignore';
import { walkTree, TreeState, IgnoreStack } from './tree';
import { UNIVERSAL_IGNORES } from './constants';

program
  .name('dev-tree')
  .description('Enterprise-grade, highly optimized file tree generator')
  .version('2.0.0')
  .argument('[dir]', 'Directory to map', '.')
  .option('-l, --level <number>', 'Maximum depth to traverse', '5')
  .option('-c, --copy', 'Copy the uncolored tree to clipboard (LLM-ready Markdown)')
  .option('-i, --ignore <patterns>', 'Comma-separated custom ignore patterns (e.g. "*.log,assets")')
  .action(async (dir, options) => {
    try {
      const rootPath = path.resolve(process.cwd(), dir);
      const rootName = path.basename(rootPath) || '/';

      // Initialize Root Ignore instance
      const rootIg = ignore().add(UNIVERSAL_IGNORES);
      if (options.ignore) {
        const customRules = options.ignore.split(',').map((s: string) => s.trim());
        rootIg.add(customRules);
      }

      const initialIgnoreStack: IgnoreStack = [{ ig: rootIg, dirPath: rootPath }];
      
      const state: TreeState = { dirs: 0, files: 0, plainOutput: '' };

      // Stream root name instantly
      console.log(pc.cyan(pc.bold(rootName)));
      
      // Begin traversal
      await walkTree(rootPath, initialIgnoreStack, { 
        level: parseInt(options.level, 10),
        copy: options.copy
      }, state);

      // Print Summary
      const summary = `\n${state.dirs} directories, ${state.files} files`;
      console.log(pc.dim(summary));

      // Handle LLM Markdown Clipboard Output
      if (options.copy) {
        const fullPlainTree = `Project Structure:\n\`\`\`text\n${rootName}\n${state.plainOutput.trimEnd()}\n\`\`\`${summary}`;
        clipboardy.writeSync(fullPlainTree);
        console.log(pc.bgGreen(pc.black('\n Success: LLM-ready file tree copied to clipboard! ')));
      }

    } catch (error: any) {
      console.error(pc.red(`\nFatal Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parse(process.argv);
