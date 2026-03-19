export const UNIVERSAL_IGNORES = [
  // OS & Git
  '.git', '.DS_Store', 'Thumbs.db',
  
  // Node.js
  'node_modules', '.npm', '.yarn',
  
  // Python
  'venv', '.venv', 'env', '.env', '__pycache__', '.pytest_cache', '*.egg-info', '.mypy_cache', '.tox',
  
  // Build & Output directories (JS/TS, Rust, Java, Go, C++)
  'dist', 'build', 'out', 'target', '.next', '.nuxt', '.svelte-kit', 'vendor', 'bin', 'obj',
  
  // IDEs & Testing
  '.idea', '.vscode', 'coverage', '.nyc_output'
];
