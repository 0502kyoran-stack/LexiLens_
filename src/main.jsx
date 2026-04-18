// ========================================
// アプリケーション エントリーポイント
// ========================================
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './i18n.js';        // i18n（多言語）を先に初期化
import './index.css';       // Tailwind CSS + グローバルスタイル
import App from './App.jsx';

// Service Worker の登録（PWA対応）
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service Worker 登録失敗は無視（開発中は正常）
    });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
