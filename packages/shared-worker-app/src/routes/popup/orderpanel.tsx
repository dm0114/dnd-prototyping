import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { OrderPanel } from '../../components'
import { useSharedWorker } from '../../providers'

const theme = appThemes.sharedWorker

export default function OrderPanelPopup() {
  const { connected } = useSharedWorker()

  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - Order Panel (팝업) {connected && '✅'}
      </PopupHeader>
      <OrderPanel />
    </Popup>
  )
}
