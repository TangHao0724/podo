import { useMemo } from "react"
import { useSavedata } from "../store"
import { getCurrentSessionIndex, getTodaySessions } from "../lib/timerUtils"
import { useTimer } from "../hooks/useTimer"
import { Button } from "../components/ui/button"

export function TimerPage() {
  const tasks = useSavedata(s => s.appData.tasks)
  const settings = useSavedata(s => s.appData.settings)

  const todaySessions = useMemo(
    () => getTodaySessions(tasks, settings.countTypes),
    [tasks, settings.countTypes]
  )

  const initialIndex = useMemo(
    () => getCurrentSessionIndex(todaySessions),
    [todaySessions]
  )

  const {
    phase, remainSec, stopRemainSec,
    stopUsed, current, canPause,
    start, pause, resume
  } = useTimer(todaySessions, initialIndex)

  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6">

      {/* 任務資訊 */}
      {current ? (
        <>
          <h2 className="text-lg text-muted-foreground">{current.task.title}</h2>
          <p className="text-sm">{current.countType.label}</p>
        </>
      ) : (
        <h2>今日無排程</h2>
      )}

      {/* 主計時顯示 */}
      <div className="text-6xl font-mono">
        {phase === 'paused'
          ? formatTime(stopRemainSec)  // 暫停中顯示暫停倒數
          : formatTime(remainSec)
        }
      </div>

      {/* 狀態標示 */}
      <p className="text-sm text-muted-foreground">
        {{ idle: '準備開始', working: '專注中', paused: '暫停中',
           resting: '休息中', done: '完成' }[phase]}
      </p>

      {/* 暫停次數 */}
      <p className="text-xs">
        暫停 {stopUsed} / {current?.countType.allStops ?? 0}
      </p>

      {/* 控制按鈕 */}
      <div className="flex gap-4">
        {phase === 'idle' && (
          <Button onClick={start}>開始</Button>
        )}
        {phase === 'working' && (
          <Button onClick={pause} disabled={!canPause}>暫停</Button>
        )}
        {phase === 'paused' && (
          <Button onClick={resume}>繼續</Button>
        )}
      </div>

    </div>
  )
}