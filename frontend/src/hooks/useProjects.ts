import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Project, ProjectPayload } from '../api/types'
import { DATA_CHANGED_EVENT } from '../events'

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError(null)
    try {
      setProjects(await api.listProjects())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [])

  const refresh = useCallback(() => fetchProjects(false), [fetchProjects])

  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => {
    const onChanged = () => { void fetchProjects(true) }
    window.addEventListener(DATA_CHANGED_EVENT, onChanged)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onChanged)
  }, [fetchProjects])

  async function createProject(payload: ProjectPayload) {
    await api.createProject(payload)
    await refresh()
  }
  async function updateProject(id: number, payload: Partial<ProjectPayload>) {
    await api.updateProject(id, payload)
    await refresh()
  }
  async function deleteProject(id: number) {
    await api.deleteProject(id)
    await refresh()
  }

  return { projects, loading, error, refresh, createProject, updateProject, deleteProject }
}
