'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { addTask, completeTask } from '@/app/actions'
import type { Task } from '@/lib/types'

const TYPE_CONFIG: Record<string, { dot: string; badge: string; label: string }> = {
  reorder: { dot: 'bg-st-good', badge: 'bg-st-good-bg text-st-good', label: 'Reorder' },
  markdown: { dot: 'bg-st-low', badge: 'bg-st-low-bg text-st-low', label: 'Markdown' },
  missing: { dot: 'bg-gold', badge: 'bg-gold-light/60 text-gold', label: 'Missing' },
  manual: { dot: 'bg-text-muted', badge: 'bg-warm-border text-text-muted', label: 'Manual' },
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }
const PRIORITY_LABEL: Record<string, string> = { high: 'High', medium: 'Medium', low: 'Low' }
const PRIORITY_COLOR: Record<string, string> = {
  high: 'text-st-low',
  medium: 'text-st-mid',
  low: 'text-text-muted',
}

function TaskRow({
  task,
  onComplete,
}: {
  task: Task
  onComplete: (id: number, note: string) => void
}) {
  const [completing, setCompleting] = useState(false)
  const [note, setNote] = useState('')
  const cfg = TYPE_CONFIG[task.type] ?? TYPE_CONFIG.manual

  return (
    <div className="flex items-start gap-4 px-5 py-3.5">
      <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-sans text-sm font-semibold text-charcoal">{task.title}</p>
          <span className={`font-sans text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${cfg.badge}`}>
            {cfg.label}
          </span>
          <span className={`font-sans text-[10px] font-medium uppercase tracking-wide ${PRIORITY_COLOR[task.priority]}`}>
            {PRIORITY_LABEL[task.priority]}
          </span>
        </div>
        {task.detail && (
          <p className="font-sans text-xs text-text-muted mt-0.5 leading-relaxed">{task.detail}</p>
        )}

        {completing && (
          <div className="mt-2 flex flex-col gap-1.5">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a completion note (optional)…"
              rows={2}
              className="w-full font-sans text-xs text-charcoal bg-warm-bg border border-warm-border rounded px-2.5 py-1.5 resize-none focus:outline-none focus:border-gold"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onComplete(task.id, note)
                  setCompleting(false)
                }}
                className="font-sans text-xs font-semibold text-warm-white bg-charcoal rounded px-3 py-1 hover:bg-gold transition-colors"
              >
                Confirm done
              </button>
              <button
                onClick={() => setCompleting(false)}
                className="font-sans text-xs text-text-muted hover:text-charcoal transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {!completing && (
        <button
          onClick={() => setCompleting(true)}
          className="shrink-0 font-sans text-[11px] text-text-muted border border-warm-border rounded px-2.5 py-1 hover:border-st-good hover:text-st-good transition-colors"
        >
          Mark done
        </button>
      )}
    </div>
  )
}

function CompletedRow({ task }: { task: Task }) {
  const cfg = TYPE_CONFIG[task.type] ?? TYPE_CONFIG.manual
  return (
    <div className="flex items-start gap-4 px-5 py-3 opacity-60">
      <span className="mt-1.5 w-2 h-2 rounded-full shrink-0 bg-st-good" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-sans text-sm font-semibold text-charcoal line-through">{task.title}</p>
          <span className={`font-sans text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>
        {task.completion_note && (
          <p className="font-sans text-xs text-text-muted mt-0.5 leading-relaxed">
            ↳ {task.completion_note}
          </p>
        )}
      </div>
    </div>
  )
}

export function TaskBoard({ initialTasks }: { initialTasks: Task[] }) {
  const [optimisticTasks, applyOptimistic] = useOptimistic<Task[], Task | { id: number; status: 'done'; completion_note: string }>(
    initialTasks,
    (state, action) => {
      if ('title' in action) {
        return [...state, action]
      }
      return state.map((t) =>
        t.id === action.id
          ? { ...t, status: 'done' as const, completion_note: action.completion_note }
          : t
      )
    }
  )

  const [, startTransition] = useTransition()
  const [showDone, setShowDone] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  const open = optimisticTasks
    .filter((t) => t.status === 'open')
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])

  const done = optimisticTasks.filter((t) => t.status === 'done')

  function handleComplete(id: number, note: string) {
    startTransition(async () => {
      applyOptimistic({ id, status: 'done', completion_note: note })
      await completeTask(id, note)
    })
  }

  function handleAdd(formData: FormData) {
    const title = (formData.get('title') as string).trim()
    if (!title) return
    const detail = ((formData.get('detail') as string) ?? '').trim()
    const priority = (formData.get('priority') as 'high' | 'medium' | 'low') || 'medium'

    startTransition(async () => {
      applyOptimistic({
        id: Date.now(),
        title,
        detail,
        type: 'manual',
        priority,
        status: 'open',
        completion_note: null,
        source: 'manual',
        created_at: new Date().toISOString(),
      })
      setAddOpen(false)
      await addTask(formData)
    })
  }

  return (
    <section className="bg-warm-white rounded-lg border border-warm-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-warm-border bg-warm-bg">
        <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
        <h2 className="font-serif text-base font-semibold text-charcoal">Task Board</h2>
        <span className="ml-auto font-sans text-[10px] text-text-muted uppercase tracking-[0.15em]">
          {open.length} open
        </span>
        <button
          onClick={() => setAddOpen((v) => !v)}
          className="font-sans text-[11px] font-semibold text-warm-white bg-charcoal rounded px-3 py-1 hover:bg-gold transition-colors"
        >
          + Add task
        </button>
      </div>

      {/* Add task form */}
      {addOpen && (
        <form
          action={handleAdd}
          className="px-5 py-4 border-b border-warm-border bg-warm-bg/50 flex flex-col gap-2.5"
        >
          <input
            name="title"
            required
            placeholder="Task title *"
            className="font-sans text-sm text-charcoal bg-warm-white border border-warm-border rounded px-3 py-1.5 focus:outline-none focus:border-gold"
          />
          <input
            name="detail"
            placeholder="Detail / context (optional)"
            className="font-sans text-xs text-charcoal bg-warm-white border border-warm-border rounded px-3 py-1.5 focus:outline-none focus:border-gold"
          />
          <div className="flex items-center gap-3">
            <select
              name="priority"
              defaultValue="medium"
              className="font-sans text-xs text-charcoal bg-warm-white border border-warm-border rounded px-2.5 py-1.5 focus:outline-none focus:border-gold"
            >
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
            <button
              type="submit"
              className="font-sans text-xs font-semibold text-warm-white bg-charcoal rounded px-3 py-1.5 hover:bg-gold transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="font-sans text-xs text-text-muted hover:text-charcoal transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Open tasks */}
      <div className="divide-y divide-warm-border">
        {open.length === 0 ? (
          <p className="px-5 py-6 font-sans text-sm text-text-muted text-center">
            All tasks complete.
          </p>
        ) : (
          open.map((task) => (
            <TaskRow key={task.id} task={task} onComplete={handleComplete} />
          ))
        )}
      </div>

      {/* Completed toggle */}
      {done.length > 0 && (
        <div className="border-t border-warm-border">
          <button
            onClick={() => setShowDone((v) => !v)}
            className="w-full px-5 py-3 flex items-center gap-2 font-sans text-xs text-text-muted hover:text-charcoal transition-colors bg-warm-bg"
          >
            <span>{showDone ? '▲' : '▼'}</span>
            {showDone ? 'Hide completed' : `Show completed (${done.length})`}
          </button>
          {showDone && (
            <div className="divide-y divide-warm-border">
              {done.map((task) => (
                <CompletedRow key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
