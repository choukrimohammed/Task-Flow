import type { DashboardStats, Project, ProjectPayload, ProjectWithTasks, Task, TaskPayload } from './types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.detail) detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail)
    } catch {
      // ignore
    }
    throw new Error(detail)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const api = {
  getDashboard: () => request<DashboardStats>('/dashboard/'),

  listProjects: () => request<Project[]>('/projects/'),
  getProject: (id: number) => request<ProjectWithTasks>(`/projects/${id}`),
  createProject: (payload: ProjectPayload) =>
    request<Project>('/projects/', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id: number, payload: Partial<ProjectPayload>) =>
    request<Project>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id: number) => request<void>(`/projects/${id}`, { method: 'DELETE' }),

  listTasks: (params: Record<string, string | number | undefined> = {}) => {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') search.set(k, String(v))
    })
    const qs = search.toString()
    return request<Task[]>(`/tasks/${qs ? `?${qs}` : ''}`)
  },
  getTask: (id: number) => request<Task>(`/tasks/${id}`),
  createTask: (payload: TaskPayload) =>
    request<Task>('/tasks/', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id: number, payload: Partial<TaskPayload>) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
  bulkTask: (payload: { ids: number[]; status?: string; project_id?: number; archived?: boolean }) =>
    request<void>('/tasks/bulk', { method: 'POST', body: JSON.stringify(payload) }),
}
