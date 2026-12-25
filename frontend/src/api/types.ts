export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Project {
  id: number
  name: string
  description: string | null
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
}

export interface TaskPayload {
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date?: string | null
  project_id: number
}
