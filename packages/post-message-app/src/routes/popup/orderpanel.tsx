import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { OrderPanel } from '../../components'
import { usePostMessage } from '../../providers'

const theme = appThemes.postMessage

export default function OrderPanelPopup() {
  const { isChild } = usePostMessage()

  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - Order Panel (팝업) {isChild && '✅'}
      </PopupHeader>
      <OrderPanel />
    </Popup>
  )
}
