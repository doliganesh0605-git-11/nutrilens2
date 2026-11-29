import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Award, Check, Flame, Plus, Trophy } from 'lucide-react'
import { fetchChallengeProgress, fetchChallenges, updateChallengeProgress } from '../api'
import { useToast } from '../components/Toast'
import type { ChallengeProgress } from '../types'

function calculateStreak(progress: ChallengeProgress[]): number {
  let streak = 0
  let current = 0
  for (const item of progress) {
    if (item.completed) {
      current += 1
      if (current > streak) streak = current
    } else {
      current = 0
    }
  }
  return streak
}

export function Challenge() {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['challenges'],
    queryFn: ({ signal }) => fetchChallenges(signal)
  })

  const { data: progress = [], isLoading: progressLoading } = useQuery({
    queryKey: ['challenge-progress'],
    queryFn: ({ signal }) => fetchChallengeProgress(signal)
  })

  const toggleMutation = useMutation({
    mutationFn: ({ day, completed }: { day: number; completed: boolean }) =>
      updateChallengeProgress(day, completed),
    onSuccess: updated => {
      queryClient.setQueryData<ChallengeProgress[]>(['challenge-progress'], prev =>
        (prev ?? []).map(p => (p.day === updated.day ? updated : p))
      )
      showToast(
        updated.completed ? `Day ${updated.day} completed!` : `Day ${updated.day} unmarked.`,
        updated.completed ? 'success' : 'info'
      )
    },
    onError: () => {
      showToast('Could not save challenge progress.', 'error')
    }
  })

  const completedCount = progress.filter(p => p.completed).length
  const bestStreak = calculateStreak(progress)
  const pct = Math.round((completedCount / 7) * 100)

  const badges = [
    { id: 'starter', title: 'First Swap', desc: 'Complete 1 day', unlocked: completedCount >= 1 },
    { id: 'streak3', title: '3-Day Streak', desc: '3 consecutive days', unlocked: bestStreak >= 3 },
    { id: 'finisher', title: '7-Day Champion', desc: 'Complete all 7 days', unlocked: completedCount === 7 }
  ]

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <section className="flex flex-col justify-between gap-6 rounded-3xl bg-violet-700 p-8 text-white sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-violet-200 uppercase">
            <Trophy className="h-4 w-4" /> Weekly 7-Day Swap Challenge
          </span>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Small swaps, big week.</h1>
          <p className="mt-2 max-w-xl text-sm text-violet-100">
            Build your daily healthy snacking streak and unlock achievement badges.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold">
            <Flame className="h-4 w-4 text-amber-300" /> Best Streak: {bestStreak} day{bestStreak === 1 ? '' : 's'}
          </div>
        </div>

        <div className="flex flex-col items-center rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur">
          <strong className="text-3xl font-extrabold">{completedCount}/7</strong>
          <span className="text-xs text-violet-100">{pct}% complete</span>
        </div>
      </section>

      <section aria-label="Achievement Badges" className="grid gap-4 sm:grid-cols-3">
        {badges.map(badge => (
          <div
            key={badge.id}
            className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
              badge.unlocked
                ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100'
                : 'border-stone-200 bg-white opacity-60 dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            <Award className={`h-7 w-7 shrink-0 ${badge.unlocked ? 'text-amber-500' : 'text-zinc-400'}`} />
            <div>
              <strong className="block text-sm font-extrabold">{badge.title}</strong>
              <span className="text-xs opacity-80">{badge.desc}</span>
            </div>
          </div>
        ))}
      </section>

      {tasksLoading || progressLoading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          Loading challenge...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tasks.map(task => {
            const state = progress.find(p => p.day === task.day)
            const completed = Boolean(state?.completed)
            return (
              <button
                key={task.day}
                type="button"
                onClick={() => toggleMutation.mutate({ day: task.day, completed: !completed })}
                className={`flex min-h-[190px] flex-col justify-between rounded-2xl border p-5 text-left transition ${
                  completed
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'border-stone-200 bg-white hover:border-violet-300 dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
                    Day {task.day}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      completed
                        ? 'bg-emerald-600 text-white'
                        : 'border border-stone-300 text-zinc-500 dark:border-zinc-700'
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </div>
                <div>
                  <h2 className="mt-3 text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                    {task.title}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{task.description}</p>
                </div>
                <span className="mt-4 text-xs font-bold text-violet-700 dark:text-violet-400">
                  {completed ? 'Completed' : 'Tap to complete'}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </main>
  )
}
