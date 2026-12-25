import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Task, TaskPayload } from '../api/types'
import { DATA_CHANGED_EVENT } from '../events'

export interface TaskFiltersState {
  q: string
  status: string
  priority: string
  project_id?: number
}

export function useTasks(filters: TaskFiltersState) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError(null)
    try {
      setTasks(await api.listTasks({
        q: filters.q || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        project_id: filters.project_id,
      }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filters.q, filters.status, filters.priority, filters.project_id])

  const refresh = useCallback(() => fetchTasks(false), [fetchTasks])

  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => {
    const onChanged = () => { void fetchTasks(true) }
    window.addEventListener(DATA_CHANGED_EVENT, onChanged)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onChanged)
  }, [fetchTasks])

  async function createTask(payload: TaskPayload) { await api.createTask(payload); await refresh() }
  async function updateTask(id: number, payload: Partial<TaskPayload>) { await api.updateTask(id, payload); await refresh() }
  async function deleteTask(id: number) { await api.deleteTask(id); await refresh() }

  return { tasks, loading, error, refresh, createTask, updateTask, deleteTask }
}
