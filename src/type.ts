export type CountType = {
  id: number;
  label: string;       // "50/10" | "25/5"
  workTime: number;    // 分鐘
  restTime: number;    // 分鐘
  allStops: number;     // 允許暫停次數
  stopSec: number;     //暫停秒數
};

export type DoneType = {
  id: number;
  title: string;       // "完成" | "放棄" | "延後" 等自訂
};

export type Session = {
  countTypeId :number,
  startAt: string;     // ISO string
  endAt: string;
  completed: boolean |null;  // 是否完整跑完（未中斷）null為未執行
  StopTimes: number;
};

export type Task = {
  id: string;           // uuid 
  parentId: string | null; // null = 頂層任務
  title: string;
  note: string;
  createdAt: string;
  scheduledAt: string | null; // "2026-04-30" 給日曆用
  estimatedSessions: number;    // 預計幾個番茄鐘
  sessions: Session[];          // 實際執行記錄（複數）
  countTypeId: number| null; // 參照 CountType
  doneTypeId: number | null;    // null = 進行中
  order: number;                // 排序用
};

export type TaskNode = Task & {
  children: TaskNode[];
};
// 最終儲存格式
export type AppData = {
  version: number;              // schema 版本，migration 用
  settings: {
    countTypes: CountType[];
    doneTypes: DoneType[];
    minimalTime: number; //限用整數
  };
  tasks: Task[];                // 全部 task 扁平化存放，用 parentId 關聯
};

//用於頁面切換
export type Page = 'project' | 'schedule' | 'timer' ; 