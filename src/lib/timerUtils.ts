// src/lib/timerUtils.ts
import type { Task, Session, CountType } from '../type'

export type TodaySession = {
  task: Task
  session: Session
  countType: CountType
}

export function getTodaySessions(
  tasks: Task[],
  countTypes: CountType[]
): TodaySession[] {
  const today = new Date()
  const dateString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  return tasks
    .flatMap(task =>
      task.sessions
        .filter(s => s.startAt.startsWith(dateString) && !s.completed)
        .map(s => {
          const countType = countTypes.find(c => c.id === s.countTypeId)
          if (!countType) return null
          return { task, session: s, countType }
        })
        .filter(Boolean) as TodaySession[]
    )
    .sort((a, b) =>
      new Date(a.session.startAt).getTime() - new Date(b.session.startAt).getTime()
    )
}

// Step 2：根據現在時間決定當前 session
export function getCurrentSessionIndex(sessions: TodaySession[]): number {
  const now = new Date()
  // 找第一個開始時間 <= 現在 且尚未完成的
  for (let i = sessions.length - 1; i >= 0; i--) {
    const start = new Date(sessions[i].session.startAt)
    if (start <= now) return i
  }
  return 0
}