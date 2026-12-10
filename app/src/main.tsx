// SPDX-License-Identifier: LicenseRef-Summer-Platform-Restriction-1.1
// Copyright (c) 2026 宋夏天Dazzle
// 作者全平台ID：宋夏天Dazzle；公众号：送你整个夏天
// Source: https://github.com/songsummer920-dazzle/three-scope-map-skill
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';
const config=window.__SUMMER_MAP_2D_CONFIG__;
window.__SUMMER_MAP_2D_CONFIG__={...config,controls:{top:'24px',right:'24px',bottom:'24px',...config?.controls}};
createRoot(document.getElementById('app')!).render(<React.StrictMode><App /></React.StrictMode>);
