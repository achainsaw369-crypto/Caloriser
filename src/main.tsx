import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startUpdateChecks } from './platform/webUpdate';
import { store } from './state';
import './styles.css';

// Запрет масштабирования щипком: iOS не учитывает user-scalable=no
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}

store.init().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  startUpdateChecks();
});
