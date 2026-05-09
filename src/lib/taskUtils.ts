// src/lib/taskUtils.ts

import type { CountType, Task, TaskNode } from "../type"

// 樹狀結構
export function buildTaskTree(tasks: Task[]): TaskNode[]{
  const taskMap: { [key: string]: TaskNode } = {};
  const tree: TaskNode[] = [];

  // 第一步：初始化 Map，將每個任務包裝成 TaskNode
  tasks.forEach(task => {
    taskMap[task.id] = { ...task, children: [] };
  });

  // 第二步：構建樹狀關係
  tasks.forEach(task => {
    const node = taskMap[task.id];
    if (task.parentId === null) {
      // 如果沒有 parentId，代表它是頂層任務（Root）
      tree.push(node);
    } else {
      // 找到父節點，並將當前節點推入父節點的 children 中
      const parent = taskMap[task.parentId];
      if (parent) {
        parent.children.push(node);
        // 選項：根據 order 排序子任務
        parent.children.sort((a, b) => a.order - b.order);
      }
    }
  });

  // 對頂層任務進行排序
  return tree.sort((a, b) => a.order - b.order);
}
export function getChildren(tasks: Task[], parentId: string): Task[] {
  return tasks
    .filter(t => t.parentId === parentId)
    .sort((a, b) => a.order - b.order)
}

// 取得所有頂層任務
export function getRootTasks(tasks: Task[]): Task[] {
  return tasks
    .filter(t => t.parentId === null)
    .sort((a, b) => a.order - b.order)
}

// 計算子任務番茄鐘加總
export function sumChildEstimatedSessions(tasks: Task[], parentId: string): number {
  return getChildren(tasks, parentId)
    .reduce((sum, t) => sum + t.estimatedSessions, 0)
}

export function sumChildSessions(tasks: Task[], parentId: string): number {
  return getChildren(tasks, parentId)
    .reduce((sum, t) => sum + t.sessions.filter((e) => e.completed === true).length, 0)
}

// 依 scheduledDate 取得當日任務
export function getTasksByDate(tasks: Task[], date: string): Task[] {
  return tasks.filter(t => t.scheduledDate === date)
}

