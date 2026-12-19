import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onNeedRefresh() {
      // autoUpdate handles activation automatically
    },
    onOfflineReady() {
      // App cached for offline local play
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
