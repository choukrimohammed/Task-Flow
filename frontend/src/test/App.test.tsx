import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import App from '../App'

vi.mock('../api/client', () => ({
  api: {
    getDashboard: vi.fn().mockResolvedValue({
      total_projects: 2,
      total_tasks: 5,
      todo_tasks: 2,
      in_progress_tasks: 2,
      done_tasks: 1,
      overdue_tasks: 1,
    }),
    listTasks: vi.fn().mockResolvedValue([]),
    listProjects: vi.fn().mockResolvedValue([]),
  },
}))

describe('App', () => {
  it('renders dashboard stats', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(await screen.findByText('Total tasks')).toBeInTheDocument()
    expect(await screen.findByText('5')).toBeInTheDocument()
  })
})
