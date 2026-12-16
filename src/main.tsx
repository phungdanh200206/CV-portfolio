import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Font tự host (có subset tiếng Việt)
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/600.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/600.css'
import '@fontsource/jetbrains-mono/400.css'
import './styles/global.css'
import App from './App.tsx'
import { LangProvider } from './i18n/lang'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <App />
    </LangProvider>
  </StrictMode>,
)
