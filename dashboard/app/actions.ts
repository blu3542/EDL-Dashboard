'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

function makeClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function addTask(formData: FormData) {
  const title = (formData.get('title') as string).trim()
  const detail = ((formData.get('detail') as string) ?? '').trim()
  const priority = (formData.get('priority') as string) || 'medium'

  if (!title) return

  const sb = makeClient()
  await sb.from('tasks').insert({
    title,
    detail,
    type: 'manual',
    priority,
    source: 'manual',
  })

  revalidatePath('/')
}

export async function completeTask(id: number, note: string) {
  const sb = makeClient()
  await sb
    .from('tasks')
    .update({ status: 'done', completion_note: note.trim() || null })
    .eq('id', id)

  revalidatePath('/')
}
