import { store } from '@/lib/store'
import { PipelineBoard } from '@/components/pipeline-board'

export default async function PipelinePage() {
  const contacts = await store.contacts.list()
  return <PipelineBoard initialContacts={contacts} />
}
