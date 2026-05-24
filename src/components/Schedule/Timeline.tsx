import { generateTimeSlots, getSessionBarStyle, SLOT_BODY_WIDTH, SLOT_HEAD_WIDTH, SLOT_HEIGHT } from "../../lib/scheduleUtils"
import { useDroppable ,useDraggable } from '@dnd-kit/react'
import { useSavedata } from "../../store"
import type { CountType, Session, Task } from "../../type"
import { useEffect, useMemo, useRef, useState } from "react"


type TimeProps = {
  onSelected: (scheduledAt: string) => void  // 改回傳 ISO string
  date: Date,
  selectedSession: (sessionData:{task: Task, sessionStartAt: string})=>void
}

export function TimeLine({ onSelected, date ,selectedSession }: TimeProps) {
  const minimalTime = useSavedata(s => s.appData.settings.minimalTime);
  const tasks = useSavedata(s => s.appData.tasks);  
  const countTypes = useSavedata(s => s.appData.settings.countTypes);
  const slots : { time: string; min: number; dateTime: Date }[] = generateTimeSlots(1,date,0,24);
  const dateString = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
  const todaySessions = useMemo(() =>
  tasks.flatMap(task =>
    task.sessions
      .filter(s => {
        const sessionDate = new Date(s.startAt)
        const sessionLocalDate = [
          sessionDate.getFullYear(),
          String(sessionDate.getMonth() + 1).padStart(2, '0'),
          String(sessionDate.getDate()).padStart(2, '0')
        ].join('-')
        return sessionLocalDate === dateString
      })
      .map(s => ({ session: s, task }))
  ), [tasks, dateString]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t + 1)
    }, 60_000)  // 每分鐘更新一次

    return () => clearInterval(id)
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);
    const nowSlotTime = useMemo(() => {
      const now = new Date()
      const isToday =
        now.getFullYear() === date.getFullYear() &&
        now.getMonth() === date.getMonth() &&
        now.getDate() === date.getDate()

      if (!isToday) return null

      const totalMin = now.getHours() * 60 + now.getMinutes()
      const hh = Math.floor(totalMin / 60)
      const mm = totalMin % 60
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
    }, [date, tick]);

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const now = new Date()
    const isToday =
      now.getFullYear() === date.getFullYear() &&
      now.getMonth() === date.getMonth() &&
      now.getDate() === date.getDate()

    if (!isToday) return

    // 等瀏覽器渲染完再執行
    requestAnimationFrame(() => {
      const currentMin = now.getHours() * 60 + now.getMinutes()
      const startMin = 0 * 60  // 你改成從 0 開始了
      const slotIndex = Math.max(0, currentMin - startMin)
      const targetTop = slotIndex * SLOT_HEIGHT

      container.scrollTop = targetTop - container.clientHeight / 2
    })
  }, [date]);
  return (
    <div className="relative flex-1 h-full overflow-y-auto " ref={containerRef}> 
      {slots.map((i) => (
        <MinimalBlock
          key={i.time}
          isHead={(i.min % (minimalTime * 5)) === 0}
          isOccupied={false}
          timeString={i.time}
          datetime={i.dateTime}
          onSelected={onSelected}
          isNow={i.time === nowSlotTime}
        />
      ))}

      {todaySessions.map(({ session, task }) => {
        const countType = countTypes.find(c => c.id === session.countTypeId)
        if (!countType) return null
        return (
          <SessionBar
            key={session.startAt}
            session={session}
            task={task}
            slots={slots}
            countType={countType}
            isCountUp = {true}
            selectedSession = {() =>{selectedSession({task: task,sessionStartAt: session.startAt})}}
          />
        )
      })}
    </div>
  )
}

type BlockProps = {
    isHead: boolean,
    isOccupied:boolean,
    isNow:boolean,
    timeString: string,
    datetime: Date,
    onSelected: (timeString:string) => void,
}

function MinimalBlock({ isHead, isOccupied, timeString, datetime, onSelected,isNow =false }: BlockProps) {
  const isoString = datetime.toString()
  const { ref } = useDroppable({
    id: isoString,
    disabled: isOccupied,
    data: { scheduledAt: isoString }
  })
  const slotWidth = isHead ? SLOT_HEAD_WIDTH : SLOT_BODY_WIDTH;
  return (
    <div
      ref={ref}
      className={`flex-1 h-full overflow-visible ${isNow ? 'bg-emerald-400' :'bg-background'} border `}
      style={{ height: SLOT_HEIGHT, width: slotWidth}}  
    >
      {isHead && (
        <span className="text-xs text-muted-foreground ml-1 whitespace-nowrap" style={{ left: slotWidth + 6 }}>
          {timeString}
        </span>
      )}
        <button
          onClick={() => onSelected(isoString)}
          className="absolute inset-0 opacity-0 cursor-pointer z-10"
        >
        </button>

    </div>
  )
}

type SessionBarProps = {
  session: Session
  task: Task
  slots: { time: string; min: number; dateTime: Date }[]
  countType: CountType
  isCountUp?: boolean
  selectedSession: (sessionData:{task: string, sessionStartAt: string}) => void
}

function SessionBar({
  session, task, slots, countType, isCountUp = true, selectedSession
}: SessionBarProps) {
  const style = getSessionBarStyle(session, slots, countType, isCountUp)
  if (!style) return null

  const { ref } = useDraggable({
    id: `session-${task.id}-${session.startAt}`,
    data: { task, addedStartAt: session.startAt }
  })

  return (
    <div
      ref={ref}
      className="absolute left-0 right-1 z-10 cursor-grab"
      style={{ top: style.top, height: style.totalHeight }}
      onClick={() => selectedSession({task: task.id,sessionStartAt: session.startAt})}
    >
      <SessionBarContent
        task={task}
        countType={countType}
        isCountUp={isCountUp}
        height={style.totalHeight}
      />
    </div>
  )
}

type SessionBarContentProps = {
  task: Task
  countType: CountType
  isCountUp?: boolean
  height: number  // 讓 overlay 知道要多高
}

export function SessionBarContent({
  task, countType, isCountUp = true, height
}: SessionBarContentProps) {
  const workHeight = countType.workTime * SLOT_HEIGHT
  const restHeight = countType.restTime * SLOT_HEIGHT
  const stopMins = isCountUp ? (countType.allStops * countType.stopSec) / 60 : 0
  const stopHeight = Math.ceil(stopMins) * SLOT_HEIGHT

  return (
    <div className="rounded overflow-hidden border border-primary w-full"
      style={{ height }}
    >
      <div className="w-full flex items-start px-1 overflow-hidden bg-chart-5"
        style={{ height: workHeight, opacity: 0.5}}
      >
        <span className="text-md font-medium truncate">{task.title}</span>
      </div>

      <div className="w-full bg-chart-2"
        style={{ height: restHeight, opacity: 0.5 }}
      >
        <span className="text-md font-medium truncate ">休息時段</span>
      </div>

      {isCountUp && stopHeight > 0 && (
        <div className="w-full flex items-start px-1 bg-chart-1"
          style={{ height: stopHeight, opacity: 0.5 }}
        >
          <span className="text-md font-medium truncate">
            {`暫停預留時間 ${countType.allStops} X ${countType.stopSec}s`}
          </span>
        </div>
      )}
    </div>
  )
}