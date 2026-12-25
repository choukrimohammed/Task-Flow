export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Project {
  id: number
  name: string
  description: string | null
  start_date: string | null
  target_date: string | null
  status: string
  color: string | null
  created_at: string
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  project_id: number
  start_date: string | null
  estimate_minutes: number | null
  tags: string | null
  archived: boolean
  position: number
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface ProjectWithTasks extends Project {
  tasks: Task[]
}

export interface DashboardStats {
  total_projects: number
  total_tasks: number
  todo_tasks: number
  in_progress_tasks: number
  done_tasks: number
  overdue_tasks: number
}

export interface ProjectPayload {
  name: string
  description?: string | null
  start_date?: string | null
  target_date?: string | null
  status?: string
  color?: string
}

export interface TaskPayload {
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date?: string | null
  project_id: number
  estimate_minutes?: number
  tags?: string
  archived?: boolean
  position?: number
}
