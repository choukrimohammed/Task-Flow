export function formatDate(value: string | null): string {
  if (!value) return 'No due date'
  const d = new Date(value + 'T00:00:00')
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = { todo: 'To do', in_progress: 'In progress', done: 'Done' }
  return map[status] || status
}

export function priorityLabel(priority: string): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}

export function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === 'done') return false
  const today = new Date().toISOString().slice(0, 10)
  return dueDate < today
}
