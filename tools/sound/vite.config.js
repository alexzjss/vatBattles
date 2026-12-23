import { defineConfig } from 'vite'; import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ root: import.meta.dirname, plugins: [viteSingleFile()], build: { outDir: '../../dist-sound', emptyOutDir: true, target: 'es2022', assetsInlineLimit: 1e8 } });
