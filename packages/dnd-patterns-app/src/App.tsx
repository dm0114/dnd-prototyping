import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { BroadcastChannelProvider } from './providers'
import IndexPage from './routes'
import CurrentPage from './routes/current'
import HookBasedPage from './routes/hook-based'
import WrapperPage from './routes/wrapper'
import HeadlessPage from './routes/headless'

export default function App() {
  return (
    <BroadcastChannelProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/current" element={<CurrentPage />} />
          <Route path="/hook-based" element={<HookBasedPage />} />
          <Route path="/wrapper" element={<WrapperPage />} />
          <Route path="/headless" element={<HeadlessPage />} />
        </Routes>
      </BrowserRouter>
    </BroadcastChannelProvider>
  )
}
