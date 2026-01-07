import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SharedWorkerProvider } from './providers'
import MainPage from './routes'
import MailWritePopup from './routes/popup/mailwrite'
import OrderPanelPopup from './routes/popup/orderpanel'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'

export default function App() {
  return (
    <SharedWorkerProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/popup/mailwrite" element={<MailWritePopup />} />
          <Route path="/popup/orderpanel" element={<OrderPanelPopup />} />
        </Routes>
      </BrowserRouter>
    </SharedWorkerProvider>
  )
}
