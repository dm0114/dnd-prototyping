import { appThemes, Popup, PopupHeader } from '@dnd-prototype/shared'
import { MailWrite } from '../../components'
import { useSharedWorker } from '../../providers'

const theme = appThemes.sharedWorker

export default function MailWritePopup() {
  const { connected } = useSharedWorker()

  return (
    <Popup>
      <PopupHeader color={theme.primary}>
        {theme.icon} {theme.name} - 새 메일 작성 (팝업) {connected && '✅'}
      </PopupHeader>
      <MailWrite />
    </Popup>
  )
}
