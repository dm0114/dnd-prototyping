import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { MailWrite } from '../../components'
import { usePostMessage } from '../../providers'

const theme = appThemes.postMessage

export default function MailWritePopup() {
  const { isChild } = usePostMessage()

  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - 새 메일 작성 (팝업) {isChild && '✅'}
      </PopupHeader>
      <MailWrite />
    </Popup>
  )
}
