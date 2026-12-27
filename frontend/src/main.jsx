import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { GardenProvider } from './context/GardenContext'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <GardenProvider>
          <App />
        </GardenProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
