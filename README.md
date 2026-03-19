# 🌳 dev-tree-cli

An enterprise-grade, memory-efficient file tree generator built for modern development workflows and LLM (ChatGPT/Claude) context sharing.

## 💡 The Philosophy (Why I built this)

Standard `tree` commands are notoriously dumb. If you run them in a modern project, they blindly traverse `node_modules`, `.git`, or `venv`, spewing thousands of irrelevant files into your terminal. Furthermore, modern development often requires copying project structures to feed into LLMs for context, which requires stripping terminal color codes and wrapping the output in Markdown.

I built `dev-tree` to solve these exact problems. It is designed with three core principles:
1. **Context-Aware:** It natively understands `.gitignore` files. More importantly, it supports **nested gitignores** (vital for Monorepos).
2. **Memory Efficient:** Instead of building massive strings in memory (which causes V8 heap crashes on massive repos), it uses **asynchronous streaming** (`process.stdout.write`) to emit lines instantly.
3. **LLM-Ready:** A single flag (`-c`) copies the entire tree to your clipboard, perfectly formatted in a Markdown code block, ready to paste to ChatGPT or Claude.

## ✨ Features

- 🚀 **Lightning Fast:** Written in TypeScript and bundled with `esbuild` (via `tsup`).
- 🧠 **Smart Exclusions:** Automatically ignores universal junk (`node_modules`, `venv`, `dist`, `.DS_Store`, etc.) regardless of language.
- 📁 **VS Code Style Sorting:** Directories are always sorted at the top, followed by files alphabetically.
- 📋 **Clipboard Integration:** Instantly copy clean, uncolored trees wrapped in Markdown.
- 🛡️ **Type-Safe & Robust:** Bulletproof error handling for unreadable directories or malformed ignore rules.

## 📦 Installation

Install the package globally via npm:

```bash
npm install -g dev-tree-cli
```

*(Note: You can also run it on the fly without installing via `npx dev-tree-cli`)*

## 🚀 Usage

Navigate to any directory in your terminal and run:

```bash
dev-tree
```

### Command Line Options

| Flag | Alias | Description | Default |
| :--- | :--- | :--- | :--- |
| `-l` | `--level` | Maximum depth to traverse the directory tree. | `5` |
| `-c` | `--copy` | Copies the uncolored tree to clipboard (wrapped in LLM-ready Markdown). | `false` |
| `-i` | `--ignore` | Comma-separated custom ignore patterns (e.g. `*.log,assets`). | `""` |

### Examples

**1. Basic Run (Limit to 3 levels deep):**
```bash
dev-tree -l 3
```

**2. Prepare context for ChatGPT:**

```bash
dev-tree -c
# Instantly copies a formatted markdown block to your clipboard.
```

**3. Ad-hoc Ignore Rules:**

```bash
# Ignore the default stuff, PLUS any local .env files and the 'assets' folder
dev-tree -i ".env*, assets"
```

## 🏗️ Architecture Notes (For Future Reference)

If I need to maintain or update this package later, here is how the core engine works:

- **The `IgnoreStack`:** As the recursive function (`walkTree` in `src/tree.ts`) dives into directories, it checks for local `.gitignore` files. If it finds one, it pushes it onto the `IgnoreStack`. Files are checked against *all* applicable ignore rules in the stack. This ensures a `/backend/.gitignore` doesn't accidentally exclude files in `/frontend`.
- **Streaming Output:** The tool tracks state (`dirs` and `files` count) in memory, but the actual visual output is streamed directly to `process.stdout`. The only time we hold the full string in memory is if the `--copy` flag is passed (stored in `state.plainOutput`).
- **Universal Constants:** Hardcoded exclusions across Node, Python, Rust, Go, and Java are maintained in `src/constants.ts` to ensure out-of-the-box cleanliness.

## 🛠️ Local Development

To clone and modify this package locally:

```bash
git clone <your-repo-url>
cd dev-tree-cli
npm install

# Build the TypeScript files (uses tsup for instant bundling)
npm run build

# Link globally to test your local changes
npm link
```
