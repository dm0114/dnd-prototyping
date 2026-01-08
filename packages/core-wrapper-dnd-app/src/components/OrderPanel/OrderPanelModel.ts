import { makeAutoObservable } from 'mobx'
import { DropModel, DragModel, DragTypes, DropEventOf, DropSource, FileItem } from '../../dnd'
import type { OrderFile } from './types'

const mockFiles: OrderFile[] = [
  { id: '1', name: 'contract.pdf', size: 1500000, url: 'https://example.com/contract.pdf', source: 'order' },
  { id: '2', name: 'invoice.pdf', size: 750000, url: 'https://example.com/invoice.pdf', source: 'order' },
]

/**
 * OrderPanelModel - MobX Model + DropModel 조합 예제
 */
export class OrderPanelModel {
  files: OrderFile[] = mockFiles
  drop: DropModel<typeof DragTypes.FILE>

  constructor() {
    this.drop = new DropModel([DragTypes.FILE], this.handleDrop)
    makeAutoObservable(this)
  }

  handleDrop = (event: DropEventOf<typeof DragTypes.FILE>, source: DropSource) => {
    console.log('[OrderPanel] handleDrop:', { event, source })

    // ✨ Discriminated Union: event.data.file 자동 추론
    const newFile: OrderFile = {
      id: `drop-${Date.now()}-${event.data.file.id}`,
      name: event.data.file.name,
      size: event.data.file.size,
      url: event.data.file.url,
      source: 'external',
    }

    this.files.push(newFile)
  }

  /**
   * 파일별 DragModel 생성
   */
  createDragModel(file: OrderFile) {
    return new DragModel(DragTypes.FILE, () => ({
      file: {
        id: file.id,
        name: file.name,
        size: file.size,
        url: file.url,
      } as FileItem,
    }))
  }
}
