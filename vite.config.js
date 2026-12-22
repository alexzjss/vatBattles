import { defineConfig } from 'vite'; import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base: './', assetsInclude: ['**/*.bin'], plugins: [viteSingleFile()], build: { rollupOptions: { input: 'play.html' }, target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5 }, server: { host: true } });
