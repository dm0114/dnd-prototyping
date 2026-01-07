import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { MailWrite } from '../../components'

const theme = appThemes.broadcastChannel

export default function MailWritePopup() {
  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - 새 메일 작성 (팝업)
      </PopupHeader>
      <MailWrite />
    </Popup>
  )
}
