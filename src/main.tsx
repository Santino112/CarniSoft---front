import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initInstallPrompt } from './pwa/installPrompt.ts';
import './index.css'
import App from './App.tsx'

initInstallPrompt(); 

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
