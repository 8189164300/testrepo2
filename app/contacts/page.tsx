import { store } from '@/lib/store'
import { ContactsList } from '@/components/contacts-list'

export default async function ContactsPage() {
  const contacts = await store.contacts.list()
  return <ContactsList initialContacts={contacts} />
}
