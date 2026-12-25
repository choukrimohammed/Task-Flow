import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import TasksPage from './pages/TasksPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage from './pages/SettingsPage'
import { ToastProvider } from './components/Toaster'
import { ConfirmProvider } from './components/ConfirmDialog'
import { applySettings, loadSettings, SETTINGS_EVENT } from './settings'

export default function App() {
  useEffect(() => {
    const sync = () => applySettings(loadSettings())
    sync()
    window.addEventListener(SETTINGS_EVENT, sync)
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    media?.addEventListener?.('change', sync)
    return () => {
      window.removeEventListener(SETTINGS_EVENT, sync)
      media?.removeEventListener?.('change', sync)
    }
  }, [])

  return (
    <ToastProvider>
      <ConfirmProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ConfirmProvider>
    </ToastProvider>
  )
}
