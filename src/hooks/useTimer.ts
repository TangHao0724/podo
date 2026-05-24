import { useCallback, useEffect, useRef, useState } from 'react'
import type { TodaySession } from '../lib/timerUtils'


type TimerPhase = 'idle' | 'working' | 'paused' | 'resting' | 'done'

// type TimerState = {
//   phase: TimerPhase
//   remainSec: number      // 主計時剩餘秒數
//   stopRemainSec: number  // 暫停倒數剩餘秒數
//   stopUsed: number       // 已用暫停次數
//   sessionIndex: number   // 目前第幾個 session
// }
export function useTimer(sessions: TodaySession[], initialIndex: number) {
  const [phase, setPhase] = useState<TimerPhase>('idle')
  const [remainSec, setRemainSec] = useState(0)
  const [stopRemainSec, setStopRemainSec] = useState(0)
  const [stopUsed, setStopUsed] = useState(0)
  const [sessionIndex, setSessionIndex] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  setSessionIndex(initialIndex);
  const current = sessions[sessionIndex]

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  // Step 3：開始工作計時
  const start = useCallback(() => {
    if (!current) return
    const workSec = current.countType.workTime * 60
    setRemainSec(workSec)
    setStopUsed(0)
    setPhase('working')
  }, [current])

  // Step 4：暫停
  const pause = useCallback(() => {
    if (phase !== 'working') return
    if (!current) return

    const canStop = stopUsed < current.countType.allStops
    if (!canStop) return  // 已達暫停上限

    clearTimer()
    setStopRemainSec(current.countType.stopSec)
    setStopUsed(prev => prev + 1)
    setPhase('paused')
  }, [phase, stopUsed, current])

  // Step 5：恢復（暫停倒數結束或手動繼續）
  const resume = useCallback(() => {
    if (phase !== 'paused') return
    setStopRemainSec(0)
    setPhase('working')
  }, [phase])

  // 主計時 interval
  useEffect(() => {
    if (phase === 'working') {
      intervalRef.current = setInterval(() => {
        setRemainSec(prev => {
          if (prev <= 1) {
            clearTimer()
            // 工作結束 → 進入休息
            setPhase('resting')
            if (current) {
              setRemainSec(current.countType.restTime * 60)
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    if (phase === 'resting') {
      intervalRef.current = setInterval(() => {
        setRemainSec(prev => {
          if (prev <= 1) {
            clearTimer()
            setPhase('done')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return clearTimer
  }, [phase])

  // 暫停倒數 interval
  useEffect(() => {
    if (phase !== 'paused') return

    intervalRef.current = setInterval(() => {
      setStopRemainSec(prev => {
        if (prev <= 1) {
          clearTimer()
          resume()  // 暫停時間到 → 自動恢復
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return clearTimer
  }, [phase])

  return {
    phase,
    remainSec,
    stopRemainSec,
    stopUsed,
    sessionIndex,
    current,
    canPause: stopUsed < (current?.countType.allStops ?? 0),
    start,
    pause,
    resume,
  }
}