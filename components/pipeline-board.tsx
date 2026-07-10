'use client'

import { useState, useMemo } from 'react'
import { Plus, Building2, GripVertical, DollarSign, Tag } from 'lucide-react'
import { STAGES } from '@/lib/constants'
import type { Contact } from '@/lib/schema'
import { ContactFormModal } from './contact-form-modal'

function formatValue(v: number | null) {
  if (v == null) return null
  return `$${v.toLocaleString('en-US')}`
}

export function PipelineBoard({ initialContacts }: { initialContacts: Contact[] }) {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [dragId, setDragId] = useState<number | null>(null)
  const [dragOverStage, setDragOverStage] = useState<string | null>(null)

  const byStage = useMemo(() => {
    const map: Record<string, Contact[]> = {}
    for (const s of STAGES) map[s.key] = []
    for (const c of contacts) {
      if (!map[c.stage]) map[c.stage] = []
      map[c.stage].push(c)
    }
    return map
  }, [contacts])

  async function refresh() {
    const res = await fetch('/api/contacts')
    if (res.ok) setContacts(await res.json())
  }

  async function moveContact(id: number, stage: string) {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, stage } : c)))
    await fetch(`/api/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    })
  }

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(contact: Contact) {
    setEditing(contact)
    setModalOpen(true)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Pipeline
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag a card between columns to update its stage.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus size={16} />
          Add contact
        </button>
      </div>

      {contacts.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-24 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Plus size={24} />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-foreground">No contacts yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add your first contact to start tracking deals through the pipeline.
          </p>
          <button
            onClick={openNew}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus size={16} />
            Add contact
          </button>
        </div>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
          <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((stage) => (
              <div
                key={stage.key}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOverStage(stage.key)
                }}
                onDragLeave={() => setDragOverStage((s) => (s === stage.key ? null : s))}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOverStage(null)
                  if (dragId != null) moveContact(dragId, stage.key)
                }}
                className={`flex w-[80vw] shrink-0 flex-col rounded-xl border bg-subtle p-3 transition-colors sm:w-auto ${
                  dragOverStage === stage.key ? 'border-primary bg-primary/5' : 'border-border'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="text-sm font-semibold text-foreground">{stage.label}</h3>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {byStage[stage.key]?.length || 0}
                  </span>
                </div>
                <div className="flex min-h-[80px] flex-col gap-2">
                  {byStage[stage.key]?.map((contact) => (
                    <button
                      key={contact.id}
                      type="button"
                      draggable
                      onDragStart={() => setDragId(contact.id)}
                      onDragEnd={() => setDragId(null)}
                      onClick={() => openEdit(contact)}
                      className={`group flex flex-col gap-1.5 rounded-lg border border-border bg-card p-3 text-left shadow-xs transition-all hover:shadow-md active:scale-[0.99] ${
                        dragId === contact.id ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{contact.name}</span>
                        <GripVertical size={14} className="mt-0.5 shrink-0 text-muted-foreground/50" />
                      </div>
                      {contact.company && (
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Building2 size={12} />
                          <span className="truncate">{contact.company}</span>
                        </span>
                      )}
                      {contact.value != null && (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-accent">
                          <DollarSign size={12} />
                          {formatValue(contact.value)}
                        </span>
                      )}
                      {contact.source && (
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Tag size={12} />
                          <span className="truncate">{contact.source}</span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ContactFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={refresh}
        contact={editing}
      />
    </div>
  )
}
