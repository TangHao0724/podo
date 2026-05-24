import type { CountType, Session, Task } from "../type";

export const SLOT_HEIGHT = 16;
export const SLOT_HEAD_WIDTH = 580 ;
export const SLOT_BODY_WIDTH = 480 ;
export function generateTimeSlots(
  minimalTime: number,
  date: Date,
  startHour = 6,
  endHour = 23,
): { time: string; min: number; dateTime: Date }[] {
  const slots: { time: string; min: number; dateTime: Date }[] = []

  // 取得 date 的本地年月日，建立 UTC 基準點
  const baseDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0, 0, 0, 0   // 本地午夜
  )
  console.log("baseDate",baseDate);
  let current = startHour * 60
  const end = endHour * 60

  while (current < end) {
    const hh = Math.floor(current / 60)
    const mm = current % 60

    const dateTime = new Date(baseDate)
    dateTime.setHours(hh, mm, 0, 0)  // 本地時間

    slots.push({
      time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
      min: current,
      dateTime,
    })
    current += minimalTime
  }

  return slots
}
export function calcEndAt(startAt: string, countType: CountType): string {
  const totalMins = countType.workTime + countType.restTime
  const end = new Date(startAt)
  end.setMinutes(end.getMinutes() + totalMins)
  return end.toString()
}

export function getSessionBarStyle(
  session: Session,
  slots: { time: string; min: number; dateTime: Date }[],
  countType: CountType,
  isCountUp = false,
) {
  const startIndex = slots.findIndex(
    s => s.dateTime.toString() === session.startAt
  )
  if (startIndex === -1) return null

  const workMins = countType.workTime
  const restMins = countType.restTime
  const stopMins = isCountUp
    ? (countType.allStops * countType.stopSec) / 60
    : 0

  const totalMins = workMins + restMins + stopMins

  return {
    top: startIndex * SLOT_HEIGHT,
    totalHeight: Math.ceil(totalMins) * SLOT_HEIGHT,
    workHeight: workMins * SLOT_HEIGHT,
    restHeight: restMins * SLOT_HEIGHT,
    stopHeight: Math.ceil(stopMins) * SLOT_HEIGHT,
  }
}

export function isTimeConflict(
  newStartAt: string,
  newEndAt: string,
  tasks: Task[],
  excludeSessionStartAt?: string  // 移動時排除自己
): boolean {
  const newStart = new Date(newStartAt).getTime()
  const newEnd = new Date(newEndAt).getTime()

  return tasks.some(task =>
    task.sessions.some(session => {
      // 排除自己（移動 session 的情況）
      if (session.startAt === excludeSessionStartAt) return false

      const existStart = new Date(session.startAt).getTime()
      const existEnd = new Date(session.endAt).getTime()

      // 時間區間重疊判斷
      return newStart < existEnd && existStart < newEnd
    })
  )
}