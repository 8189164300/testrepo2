'use client'

import { useState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { STAGES, LEAD_SOURCES } from '@/lib/constants'
import type { Contact } from '@/lib/schema'

type FormValues = {
  name: string
  email: string
  phone: string
  company: string
  stage: string
  value: string
  source: string
  notes: string
}

const EMPTY: FormValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  stage: 'lead',
  value: '',
  source: '',
  notes: '',
}

export function ContactFormModal({
  open,
  onClose,
  onSaved,
  contact,
}: {
  open: boolean
  onClose: () => void
  onSaved: () => void
  contact?: Contact | null
}) {
  const [values, setValues] = useState<FormValues>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setValues(
        contact
          ? {
              name: contact.name,
              email: contact.email || '',
              phone: contact.phone || '',
              company: contact.company || '',
              stage: contact.stage,
              value: contact.value != null ? String(contact.value) : '',
              source: contact.source || '',
              notes: contact.notes || '',
            }
          : EMPTY,
      )
      setError('')
      setTimeout(() => firstInputRef.current?.focus(), 0)
    }
  }, [open, contact])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!values.name.trim()) {
      setError('Name is required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const url = contact ? `/api/contacts/${contact.id}` : '/api/contacts'
      const method = contact ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) throw new Error('Save failed')
      onSaved()
      onClose()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center bg-black/40 p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-card p-6 shadow-xl max-h-[90svh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {contact ? 'Edit contact' : 'Add contact'}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="name">
              Name
            </label>
            <input
              ref={firstInputRef}
              id="name"
              type="text"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => setValues({ ...values, email: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="jane@company.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => setValues({ ...values, phone: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="(555) 555-0100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="company">
                Company
              </label>
              <input
                id="company"
                type="text"
                value={values.company}
                onChange={(e) => setValues({ ...values, company: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Company name"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="value">
                Deal value ($)
              </label>
              <input
                id="value"
                type="number"
                inputMode="numeric"
                value={values.value}
                onChange={(e) => setValues({ ...values, value: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="5000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="stage">
                Stage
              </label>
              <select
                id="stage"
                value={values.stage}
                onChange={(e) => setValues({ ...values, stage: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="source">
                Lead source
              </label>
              <select
                id="source"
                value={values.source}
                onChange={(e) => setValues({ ...values, source: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Unknown</option>
                {LEAD_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-foreground" htmlFor="notes">
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              value={values.notes}
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Any context worth remembering..."
            />
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {saving ? 'Saving...' : contact ? 'Save changes' : 'Add contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
