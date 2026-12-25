export const DATA_CHANGED_EVENT = 'taskflow:data-changed'
export const OPEN_TASK_EVENT = 'taskflow:open-task'
export const QUICK_CAPTURE_EVENT = 'taskflow:quick-capture'
export const TOGGLE_THEME_EVENT = 'taskflow:toggle-theme'

export function emitDataChanged() {
  window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT))
}

export function openTask(id: number) {
  window.dispatchEvent(new CustomEvent(OPEN_TASK_EVENT, { detail: id }))
}

export function requestQuickCapture(projectId?: number) {
  window.dispatchEvent(new CustomEvent(QUICK_CAPTURE_EVENT, { detail: projectId }))
}

export function requestThemeToggle() {
  window.dispatchEvent(new CustomEvent(TOGGLE_THEME_EVENT))
}
