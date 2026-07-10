'use client'

import { useState, useMemo } from 'react'
import { Plus, Search, Mail, Phone, Building2, Pencil, Trash2, Users, DollarSign, Tag, StickyNote } from 'lucide-react'
import { STAGES } from '@/lib/constants'
import type { Contact } from '@/lib/schema'
import { ContactFormModal } from './contact-form-modal'

function formatValue(v: number | null) {
  if (v == null) return null
  return `$${v.toLocaleString('en-US')}`
}

function stageLabel(key: string) {
  return STAGES.find((s) => s.key === key)?.label || key
}

function stageBadgeClass(key: string) {
  switch (key) {
    case 'won':
      return 'bg-success/10 text-success'
    case 'lost':
      return 'bg-danger/10 text-danger'
    case 'qualified':
      return 'bg-accent/10 text-accent'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export function ContactsList({ initialContacts }: { initialContacts: Contact[] }) {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts)
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return contacts
    return contacts.filter((c) =>
      [c.name, c.company, c.email].filter(Boolean).some((f) => f!.toLowerCase().includes(q)),
    )
  }, [contacts, query])

  async function refresh() {
    const res = await fetch('/api/contacts')
    if (res.ok) setContacts(await res.json())
  }

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(contact: Contact) {
    setEditing(contact)
    setModalOpen(true)
  }

  async function handleDelete(id: number) {
    setContacts((prev) => prev.filter((c) => c.id !== id))
    setDeletingId(null)
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Contacts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'} total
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

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, company, email..."
          className="w-full rounded-md border border-input bg-card py-2.5 pl-9 pr-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card py-24 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Users size={24} />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
            {contacts.length === 0 ? 'No contacts yet' : 'No matches'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {contacts.length === 0
              ? 'Add your first contact to get started.'
              : 'Try a different search term.'}
          </p>
          {contacts.length === 0 && (
            <button
              onClick={openNew}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus size={16} />
              Add contact
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {filtered.map((contact) => (
              <li key={contact.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-medium text-foreground">{contact.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stageBadgeClass(contact.stage)}`}>
                      {stageLabel(contact.stage)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {contact.company && (
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Building2 size={13} className="shrink-0" />
                        <span className="truncate">{contact.company}</span>
                      </span>
                    )}
                    {contact.email && (
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Mail size={13} className="shrink-0" />
                        <span className="truncate">{contact.email}</span>
                      </span>
                    )}
                    {contact.phone && (
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Phone size={13} className="shrink-0" />
                        <span className="truncate">{contact.phone}</span>
                      </span>
                    )}
                    {contact.value != null && (
                      <span className="flex items-center gap-1.5 min-w-0 font-medium text-accent">
                        <DollarSign size={13} className="shrink-0" />
                        <span className="truncate">{formatValue(contact.value)}</span>
                      </span>
                    )}
                    {contact.source && (
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Tag size={13} className="shrink-0" />
                        <span className="truncate">{contact.source}</span>
                      </span>
                    )}
                  </div>
                  {contact.notes && (
                    <div className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                      <StickyNote size={13} className="mt-0.5 shrink-0" />
                      <span className="line-clamp-1">{contact.notes}</span>
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                  <button
                    onClick={() => openEdit(contact)}
                    aria-label={`Edit ${contact.name}`}
                    className="grid h-11 w-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Pencil size={16} />
                  </button>
                  {deletingId === contact.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(contact.id)}
                        className="min-h-[44px] rounded-md bg-danger px-3 text-sm font-medium text-danger-foreground hover:bg-danger/90"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="min-h-[44px] rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeletingId(contact.id)}
                      aria-label={`Delete ${contact.name}`}
                      className="grid h-11 w-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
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
