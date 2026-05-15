import type { AppData, CountType ,DoneType} from "../type";

export function getCountType(countTypes:CountType[],id:number) : CountType {
    const nullOrError : CountType = {
        id : -999,
        label : "不存在或者錯誤類型",
        workTime : 0,
        restTime : 0,
        stopSec : 0,
        allStops : 0,
    }
  return countTypes.find(t => t.id === id)  ?? nullOrError;
}
export function getDoneType(doneTypes:DoneType[],id:number |null) : DoneType {
    const nullOrError : DoneType = {
    id : -999,
    title : "不存在或者錯誤類型",

    }
  return doneTypes.find(t => t.id === id) ?? nullOrError;
}

export function exportAppData(appData: AppData): void {
// 1. 將資料轉成 JSON 字串，縮排 2 格方便閱讀
const json = JSON.stringify(appData, null, 2)

// 2. 建立 Blob 物件
const blob = new Blob([json], { type: 'application/json' })

// 3. 建立暫時的下載連結
const url = URL.createObjectURL(blob)
const a = document.createElement('a')
a.href = url

// 4. 檔名加上日期
const date = new Date().toISOString().slice(0, 10) // "2026-05-07"
a.download = `podo-backup-${date}.json`

// 5. 觸發下載，清理連結
a.click()
URL.revokeObjectURL(url)
}

function isValidAppData(data: unknown): data is AppData {
  if (typeof data !== 'object' || data === null) return false
  const d = data as Record<string, unknown>
  
  return (
    typeof d.version === 'number' &&
    typeof d.settings === 'object' &&
    Array.isArray((d.settings as Record<string, unknown>).countTypes) &&
    Array.isArray((d.settings as Record<string, unknown>).doneTypes) &&
    Array.isArray(d.tasks)
  )
}

export function importAppData(
  file: File,
  onSuccess: (data: AppData) => void,
  onError: (msg: string) => void
): void {
  const reader = new FileReader()
  
  reader.onload = (e) => {
    try {
      const raw = e.target?.result as string
      const parsed = JSON.parse(raw)
      
      if (!isValidAppData(parsed)) {
        onError('檔案格式不正確')
        return
      }
      
      onSuccess(parsed)
      
    } catch {
      onError('無法解析檔案，請確認是有效的 JSON')
    }
  }
  
  reader.onerror = () => onError('檔案讀取失敗')
  reader.readAsText(file)
}