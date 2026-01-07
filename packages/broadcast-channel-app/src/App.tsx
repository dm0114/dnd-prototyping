import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { BroadcastChannelProvider } from './providers'
import MainPage from './routes'
import MailWritePopup from './routes/popup/mailwrite'
import OrderPanelPopup from './routes/popup/orderpanel'

export default function App() {
  return (
    <BroadcastChannelProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/popup/mailwrite" element={<MailWritePopup />} />
          <Route path="/popup/orderpanel" element={<OrderPanelPopup />} />
        </Routes>
      </BrowserRouter>
    </BroadcastChannelProvider>
  )
}
