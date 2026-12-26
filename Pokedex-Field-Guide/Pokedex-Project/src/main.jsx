import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from "react-router"
import './index.css'
import App from './App.jsx'
import { TeamProvider } from "./TeamContext.jsx";


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <TeamProvider>
      <App />
    </TeamProvider>
    </HashRouter>
  </StrictMode>,
)


