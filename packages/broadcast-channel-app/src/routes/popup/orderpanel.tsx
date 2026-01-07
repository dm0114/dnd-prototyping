import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { OrderPanel } from '../../components'

const theme = appThemes.broadcastChannel

export default function OrderPanelPopup() {
  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - Order Panel (팝업)
      </PopupHeader>
      <OrderPanel />
    </Popup>
  )
}
