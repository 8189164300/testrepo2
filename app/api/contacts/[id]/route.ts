import { store } from '@/lib/store'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const contactId = Number(id)
  const body = await req.json()
  const data: Record<string, unknown> = {}
  for (const key of ['name', 'email', 'phone', 'company', 'stage', 'source', 'notes'] as const) {
    if (key in body) data[key] = body[key] || null
  }
  if ('value' in body) {
    data.value = body.value != null && body.value !== '' ? Number(body.value) : null
  }
  const updated = await store.contacts.update(contactId, data)
  if (!updated) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json(updated)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await store.contacts.remove(Number(id))
  return Response.json({ ok: true })
}
