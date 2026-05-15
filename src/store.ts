import {create} from "zustand";
import type {AppData ,Task , CountType , DoneType, Session} from "./type"
import { persist, createJSONStorage } from 'zustand/middleware'

interface SaveDataState {
  appData: AppData;
  //task
  addTask: (task: Task) => void;
  updateTask: (id: string, partial: Partial<Task>) => void;  
  deleteTask: (id: string) => void;   
  //setting                       
  updateSettings: (newSettings: AppData['settings']) => void;
  importData: (data: AppData) => void;
  addSession: (taskId: string, session: Session) => void;
  removeSession: (taskId: string, sessionStartAt: string) => void;
}
const defaultCountType : CountType[] = [
  {
    id: 0,
    label: '25/5',
    workTime: 25,
    restTime: 5,
    allStops: 321,
    stopSec: 120
  },
  {
    id: 1,
    label: '50/10',
    workTime: 50,
    restTime: 10,
    allStops: 123,
    stopSec: 120
  },
];
const defaultDonetype : DoneType[] = [
  {
    id : 0,
    title: '完成',
  },
  {
    id : 1,
    title: '放棄',
  },
  {
    id : 2,
    title: '尚未開始',
  },
  {
    id : 3,
    title: '延後',
  },
]
//尋找最新id、order排序、
export const useSavedata = create<SaveDataState>()(
  persist(
    (set) => ({
      // 初始資料
      appData: {
        version: 0,
        settings: {
          countTypes: defaultCountType,
          doneTypes: defaultDonetype,
          minimalTime: 1,
        },
        tasks: [],
      },

      // ✅ 修正後的 addTask
      addTask: (task) => set((state) => ({
        appData: {
          ...state.appData,
          // 使用展開運算子 (...) 建立新陣列，而不是用 push
          tasks: [...state.appData.tasks, task]
        }
      })),
      updateTask: (id, partial) => set((state) =>({
        appData: {
          ...state.appData,
          tasks: state.appData.tasks.map((t) =>
            t.id === id ? { ...t, ...partial } : t
          )
        }
      })),
      deleteTask: (id) => set((state) =>({
        appData: {
        ...state.appData,
        tasks: state.appData.tasks.filter((t) => t.id !== id)
        }
      })),
      // 更新設定的範例
      updateSettings: (newSettings) => set((state) => ({
        appData: {
          ...state.appData,
          settings: { ...state.appData.settings, ...newSettings }
        }
      })),
      importData: (data) => set({ appData: data }),
      addSession: (taskId: string, session: Session) =>
        set(state => ({
          appData: {
            ...state.appData,
            tasks: state.appData.tasks.map(t =>
              t.id === taskId
                ? { ...t, sessions: [...t.sessions, session] }
                : t
            )
          }
        })),

      removeSession: (taskId: string, sessionStartAt: string) =>
        set(state => ({
          appData: {
            ...state.appData,
            tasks: state.appData.tasks.map(t =>
              t.id === taskId
                ? { ...t, sessions: t.sessions.filter(s => s.startAt !== sessionStartAt) }
                : t
            )
          }
        })),
    }),
    {
      name: 'podo-SaveData',
      storage: createJSONStorage(() => localStorage),
    }
  )
);