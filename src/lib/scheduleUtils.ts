import type { CountType } from "../type";

export function generateTimeSlots(
  minimalTime: number,
  date: Date,
  startHour = 6,
  endHour = 23,
): { time: string; min: number; dateTime: Date }[] {
  const slots: { time: string; min: number; dateTime: Date }[] = []
  let current = startHour * 60
  const end = endHour * 60
  console.log("minimalTime",minimalTime);
  console.log("date",date);
  while (current < end) {
    const hh = Math.floor(current / 60)
    const mm = current % 60

    // date 的年月日 + 當前時分
    const dateTime = new Date(date)
    dateTime.setHours(hh, mm, 0, 0)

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
  return end.toISOString()
}
