/**
 * DnD Models - MobX 클래스용 Wrapper
 *
 * observable로 isDragging, isDragOver, activeType 관리
 */

import { observable, makeObservable, action, computed } from 'mobx'
import { createDragSource, createDropTarget } from '../core'
import type { DragType, DropEventOf, DropSource } from '../types'

/**
 * Drag Source Model
 *
 * @example
 * class FileChipModel {
 *   drag = new DragModel(DragTypes.FILE, () => ({
 *     file: { id: this.file.id, name: this.file.name, ... }
 *   }))
 * }
 *
 * // Component
 * <div {...model.drag.props}>📄 {model.file.name}</div>
 */
export class DragModel<T extends DragType> {
  isDragging = false
  disabled = false

  constructor(
    private type: T,
    private getData: () => DropEventOf<T>['data'],
    options?: { disabled?: boolean }
  ) {
    this.disabled = options?.disabled ?? false
    makeObservable(this, {
      isDragging: observable,
      disabled: observable,
      setDragging: action,
      setDisabled: action,
      props: computed,
    })
  }

  setDragging = (value: boolean) => {
    this.isDragging = value
  }

  setDisabled = (value: boolean) => {
    this.disabled = value
  }

  get props() {
    return createDragSource(this.type, this.getData, {
      disabled: this.disabled,
      onStart: () => this.setDragging(true),
      onEnd: () => this.setDragging(false),
    })
  }
}

/**
 * Drop Target Model
 *
 * @example
 * class MailWriteModel {
 *   drop = new DropModel([DragTypes.FILE, DragTypes.EMAIL], this.handleDrop)
 *
 *   handleDrop = (event: DropEventOf<...>, source: DropSource) => {
 *     if (event.type === DragTypes.FILE) {
 *       // event.data.file 자동 추론
 *     }
 *   }
 * }
 *
 * // Component
 * <div {...model.drop.props}>
 *   {model.drop.activeType === DragTypes.EMAIL ? '📧' : '📁'} Drop here
 * </div>
 */
export class DropModel<T extends DragType> {
  isDragOver = false
  activeType: T | null = null
  disabled = false

  constructor(
    private accept: T[],
    private onDrop: (event: DropEventOf<T>, source: DropSource) => void,
    options?: { disabled?: boolean }
  ) {
    this.disabled = options?.disabled ?? false
    makeObservable(this, {
      isDragOver: observable,
      activeType: observable,
      disabled: observable,
      setDragOver: action,
      setActiveType: action,
      setDisabled: action,
      props: computed,
    })
  }

  setDragOver = (value: boolean) => {
    this.isDragOver = value
  }

  setActiveType = (type: T | null) => {
    this.activeType = type
  }

  setDisabled = (value: boolean) => {
    this.disabled = value
  }

  get props() {
    return createDropTarget(this.accept, {
      disabled: this.disabled,
      onEnter: (type) => {
        this.setDragOver(true)
        this.setActiveType(type)
      },
      onLeave: () => {
        this.setDragOver(false)
        this.setActiveType(null)
      },
      onDrop: this.onDrop,
    })
  }
}
