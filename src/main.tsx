import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './site.css'
import './editorial.css'

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
const syncTheme = () => {
  document.documentElement.dataset.theme = colorScheme.matches ? 'dark' : 'light'
}
syncTheme()
colorScheme.addEventListener('change', syncTheme)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
