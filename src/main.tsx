import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root')!;
const hasPrerenderedHtml =
  rootEl.innerHTML.trim().length > 0 &&
  !rootEl.innerHTML.includes('<!--app-html-->');

const appTree = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (hasPrerenderedHtml) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
