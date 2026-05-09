import { getChildren } from "../../lib/taskUtils";
import { getDoneType ,getCountType } from "../../lib/settingUtils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select";
import { useMemo } from "react";
import { useSavedata } from "../../store";
import { TaskConfigDialog } from "./TaskConfigDialog";

interface Props {
  taskId: string;
}

export function ChildTaskTable({ taskId }: Props) {
  const saveData = useSavedata((state)=> state.appData);
  // 1. 使用 useMemo 優化，避免重複轉換資料
  const selectItems = useMemo(() => {
    return saveData.settings.doneTypes.map((e) => ({
      label: e.title,
      value: String(e.id),
    }));
  }, [saveData.settings.doneTypes]);

  const childs = getChildren(saveData.tasks, taskId);
  const updateTask = useSavedata((state)=> state.updateTask);
  const setting = saveData.settings;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>子任務名稱</TableHead>
          <TableHead>狀態</TableHead>
          <TableHead>計時類型</TableHead>
          <TableHead>番茄數</TableHead>
          <TableHead className="text-right">詳細與設定</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {childs.map((task) => {
          const countTypeLabel = task.countTypeId != null
            ? getCountType(setting.countTypes, task.countTypeId).label
            : "未設定";
          const doneType = task.doneTypeId != null
            ? getDoneType(setting.doneTypes,task.doneTypeId).title
            :"進行中";
          return (
            // 2. 這裡一定要加 key
            <TableRow key={task.id}>
              <TableCell className="font-medium">{task.title}</TableCell>
              <TableCell>
                {/* 3. Select 建議加上 defaultValue 或配合狀態使用 */}
                <Select value={doneType} onValueChange={(val) =>
                  updateTask(task.id, { doneTypeId: Number(val) })
                }> 
                  <SelectTrigger className="w-full max-w-30">
                    <SelectValue placeholder="選擇狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>狀態</SelectLabel>
                      {selectItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>{countTypeLabel}</TableCell>
              <TableCell>
                {task.sessions.length} / {task.estimatedSessions}
              </TableCell>
              <TableCell className="text-right">
                <TaskConfigDialog task={task} key={task.id}/>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}