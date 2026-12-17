import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/rubik/hebrew-300.css';
import '@fontsource/rubik/hebrew-400.css';
import '@fontsource/rubik/hebrew-500.css';
import '@fontsource/rubik/latin-300.css';
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import './styles/tokens.css';
import './styles/print.css';
import './styles/scene.css';
import './styles/controls.css';
import { App } from './App.tsx';
import { Creations, isCreationsPage } from './creations/Creations.tsx';

document.documentElement.lang = 'he';
document.documentElement.dir = 'rtl';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isCreationsPage() ? <Creations /> : <App />}
  </StrictMode>,
);

// התקנה מ-Chrome: שירות עבודה רק בגרסה המפורסמת
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
