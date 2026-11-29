import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { RootBoundary } from './components/errors'
import './index.css'
import './data/photos'
import { useApp, applyLanguage } from './store/app'

// First run: adopt the system's accessibility preferences (M07: 初次读取系统偏好)
try {
  if (!localStorage.getItem('shixu-shiyang-v1')) {
    const s = useApp.getState()
    s.setSetting('reduceMotion', matchMedia('(prefers-reduced-motion: reduce)').matches)
    s.setSetting('reduceTransparency', matchMedia('(prefers-reduced-transparency: reduce)').matches)
  }
} catch { /* storage unavailable */ }

applyLanguage(useApp.getState().settings.lang ?? 'zh')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootBoundary>
      <App />
    </RootBoundary>
  </React.StrictMode>,
)
if (import.meta.env.DEV) (window as any).__app = useApp
