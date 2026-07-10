import { store } from '@/lib/store'

export async function GET() {
  const contacts = await store.contacts.list()
  return Response.json(contacts)
}

export async function POST(req: Request) {
  const body = await req.json()
  const name = (body.name || '').trim()
  if (!name) {
    return Response.json({ error: 'Name is required' }, { status: 400 })
  }
  const created = await store.contacts.create({
    name,
    email: body.email || null,
    phone: body.phone || null,
    company: body.company || null,
    stage: body.stage || 'lead',
    value: body.value != null && body.value !== '' ? Number(body.value) : null,
    source: body.source || null,
    notes: body.notes || null,
  })
  return Response.json(created, { status: 201 })
}
