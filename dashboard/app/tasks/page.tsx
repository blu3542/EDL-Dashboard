import { getTasks } from '@/lib/data'
import { TaskBoard } from '@/components/TaskBoard'

export const dynamic = 'force-dynamic'

export default async function TasksPage() {
  const tasks = await getTasks()

  return (
    <main className="max-w-screen-2xl mx-auto px-8 py-8">
      <TaskBoard initialTasks={tasks} />
    </main>
  )
}
