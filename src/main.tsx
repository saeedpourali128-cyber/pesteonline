import { StrictMode } from 'react'
import './i18n'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const rootElement = document.getElementById('root')!
const prerenderElement = document.getElementById('peste-prerender-root')

if (prerenderElement) {
  rootElement.hidden = true
  rootElement.setAttribute('aria-hidden', 'true')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (prerenderElement) {
  const revealReactApp = () => {
    if (!rootElement.querySelector('main h1')) return
    observer.disconnect()
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rootElement.hidden = false
        rootElement.removeAttribute('aria-hidden')
        prerenderElement.hidden = true
      })
    })
  }

  const observer = new MutationObserver(revealReactApp)
  observer.observe(rootElement, { childList: true, subtree: true })
  revealReactApp()
}
