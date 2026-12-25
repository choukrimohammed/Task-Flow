import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import type { Task } from '../api/types'
import { DATA_CHANGED_EVENT, OPEN_TASK_EVENT } from '../events'
import QuickCapture from '../components/QuickCapture'
import TaskDetailDrawer from '../components/TaskDetailDrawer'

vi.mock('../api/client', () => ({
  api: {
    listProjects: vi.fn(),
    getTask: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  },
}))

const project = { id: 1, name: 'Website', description: null, created_at: '2026-01-01', start_date: '2026-01-01', target_date: '2026-12-31', status: 'active', color: '#5E6AD2' }
const task: Task = {
  id: 7,
  title: 'Ship dashboard',
  description: 'Polish UI',
  status: 'todo',
  priority: 'high',
  due_date: '2026-12-30',
  project_id: 1,
  start_date: '2026-01-01',
  estimate_minutes: 120,
  tags: 'ui,priority',
  archived: false,
  position: 1,
  completed_at: null,
  created_at: '2026-01-01',
  updated_at: '2026-01-02',
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(api.listProjects).mockResolvedValue([project])
  vi.mocked(api.getTask).mockResolvedValue(task)
  vi.mocked(api.createTask).mockResolvedValue({ ...task, id: 8 })
  vi.mocked(api.updateTask).mockResolvedValue({ ...task, status: 'in_progress' })
})

describe('enhancements', () => {
  it('captures a task and emits a data-changed event', async () => {
    const changed = vi.fn()
    window.addEventListener(DATA_CHANGED_EVENT, changed)
    render(<QuickCapture open onClose={() => {}} />)

    const input = await screen.findByLabelText('Task title')
    await waitFor(() => expect(input).toHaveFocus())
    fireEvent.change(input, { target: { value: 'Write release notes' } })
    fireEvent.click(screen.getByRole('button', { name: 'Capture' }))

    await waitFor(() => expect(api.createTask).toHaveBeenCalledWith(expect.objectContaining({ title: 'Write release notes', project_id: 1, status: 'todo' })))
    expect(changed).toHaveBeenCalled()
    window.removeEventListener(DATA_CHANGED_EVENT, changed)
  })

  it('opens task details and updates status inline', async () => {
    const changed = vi.fn()
    window.addEventListener(DATA_CHANGED_EVENT, changed)
    render(<TaskDetailDrawer />)
    act(() => { window.dispatchEvent(new CustomEvent(OPEN_TASK_EVENT, { detail: 7 })) })

    expect(await screen.findByRole('dialog', { name: 'Task details' })).toBeInTheDocument()
    expect(await screen.findByDisplayValue('Ship dashboard')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /In progress/ }))

    await waitFor(() => expect(api.updateTask).toHaveBeenCalledWith(7, { status: 'in_progress' }))
    expect(changed).toHaveBeenCalled()
    window.removeEventListener(DATA_CHANGED_EVENT, changed)
  })
})
