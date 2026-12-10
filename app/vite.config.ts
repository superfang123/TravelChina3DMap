// SPDX-License-Identifier: LicenseRef-Summer-Platform-Restriction-1.1
// Copyright (c) 2026 宋夏天Dazzle
// 作者全平台ID：宋夏天Dazzle；公众号：送你整个夏天
// Source: https://github.com/songsummer920-dazzle/three-scope-map-skill
import { defineConfig } from 'vite';
export default defineConfig({
  optimizeDeps: { exclude: ['maplibre-gl'] },
  server: { proxy: { '/openfreemap': { target: 'https://tiles.openfreemap.org', changeOrigin: true, rewrite: path => path.replace(/^\/openfreemap/, '') } } },
  build: { rollupOptions: { output: { manualChunks(id) { if (id.includes('/node_modules/three/')) return 'vendor-three'; if (id.includes('/node_modules/react')) return 'vendor-react'; } } } },
});
