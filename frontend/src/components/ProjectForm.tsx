import { useState } from 'react'
import type { ProjectPayload } from '../api/types'

interface Props {
  initial?: ProjectPayload
  submitLabel: string
  onSubmit: (payload: ProjectPayload) => Promise<void> | void
  onCancel?: () => void
}

export default function ProjectForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSubmit({ name: name.trim(), description: description.trim() || null })
      if (!initial) {
        setName('')
        setDescription('')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="project-name" className="block text-sm font-medium text-slate-700 mb-1">Name</label>
        <input id="project-name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={name} onChange={e => setName(e.target.value)} placeholder="Project name" required maxLength={200} />
      </div>
      <div>
        <label htmlFor="project-description" className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea id="project-description" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" rows={3} />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
          {saving ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-100">Cancel</button>
        )}
      </div>
    </form>
  )
}
