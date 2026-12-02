import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import './styles.css'
import OutreachApp from './OutreachApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OutreachApp />
  </StrictMode>,
)
