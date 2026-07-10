import { eq, desc } from 'drizzle-orm'
import { getDb } from './db'
import { contacts, type NewContact } from './schema'

export const store = {
  contacts: {
    async list() {
      const db = await getDb()
      return db.select().from(contacts).orderBy(desc(contacts.createdAt))
    },
    async get(id: number) {
      const db = await getDb()
      const [row] = await db.select().from(contacts).where(eq(contacts.id, id))
      return row
    },
    async create(data: NewContact) {
      const db = await getDb()
      const [row] = await db.insert(contacts).values(data).returning()
      return row
    },
    async update(id: number, data: Partial<NewContact>) {
      const db = await getDb()
      const [row] = await db.update(contacts).set(data).where(eq(contacts.id, id)).returning()
      return row
    },
    async remove(id: number) {
      const db = await getDb()
      await db.delete(contacts).where(eq(contacts.id, id))
    },
  },
}
