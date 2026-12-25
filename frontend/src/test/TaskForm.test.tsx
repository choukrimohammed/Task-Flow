import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import TaskForm from '../components/TaskForm'

const projects = [{ id: 1, name: 'Project One', description: null, created_at: '2026-01-01T00:00:00', start_date: '2026-01-01', target_date: '2026-12-31', status: 'active', color: '#5E6AD2' }]

describe('TaskForm', () => {
  it('submits a new task', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(<TaskForm projects={projects} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Title'), 'My task')
    await user.selectOptions(screen.getByLabelText('Priority'), 'high')
    await user.click(screen.getByRole('button', { name: 'Add task' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'My task', priority: 'high', project_id: 1, status: 'todo' }),
    )
  })
})
