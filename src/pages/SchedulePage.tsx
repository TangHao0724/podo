import { useMemo, useState } from "react";
import { TimeLine } from "../components/Schedule/Timeline";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/ui/resizable";
import { useSavedata } from "../store";
import { buildTaskTree } from "../lib/taskUtils";
import { TaskTree } from "../components/Schedule/TaskTree";
import type { Session, Task } from "../type";
import { DragDropProvider, DragOverlay  } from '@dnd-kit/react'
import { Calendar } from "../components/ui/calendar";
import { calcEndAt } from "../lib/scheduleUtils";

export function SchedulePage(){
    const [selectedTime ,setselectedTime] = useState<string>("");
    const [seletedTask,setSeletedTask] = useState<Task>();
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const tasks = useSavedata((state) => state.appData.tasks);
    const taskTree = useMemo(() => buildTaskTree(tasks), [tasks]);
    const settings = useSavedata(state => state.appData.settings);
    const updateTask = useSavedata((state) => state.updateTask);
    const addSession = useSavedata((state)=> state.addSession);
    const removeSession = useSavedata(state => state.removeSession);


    const scheduledTasks = tasks.filter(t => t.sessions !== null)
    console.log('已排程任務:', scheduledTasks)

    const handleAssign = (task: Task) => {
    setSeletedTask(task)
    if (selectedTime) {
        updateTask(task.id, { scheduledAt: selectedTime });
        setselectedTime("");   // 指派完清空
        setSeletedTask(undefined);
    }
    }

    return(
        <>
        <h1>這裡是時間表頁面</h1>
        <h2>選擇的時間：{selectedTime == "" ? "尚未選擇":selectedTime}</h2>
        <h2>選擇的任務：{seletedTask == null ? "尚未選擇":seletedTask?.title}</h2>
        <DragDropProvider
        onDragStart={( event ) => {
            setActiveTask(event.operation.target?.data.task ?? null)
        }}  
        onDragEnd={( event ) => {
            if (event.canceled) return;
            const targetTime = event.operation.target?.id as string
            const sourceTask = event.operation.source?.data?.task as Task
            const countType = settings.countTypes
            .find(c => c.id === sourceTask.countTypeId);
            console.log(event.operation.target?.id);
            if (!countType) return;
            console.log(event.operation.source?.data?.task);
            //檢索所有任務是否有在該時段有事件，發出alert-dialog
            if (targetTime && sourceTask) {
                addSession(sourceTask.id, {
                    countTypeId: sourceTask.countTypeId!,
                    startAt: targetTime,
                    endAt: calcEndAt(targetTime, countType),
                    completed: null,
                    StopTimes: 0
                })
                setActiveTask(null)
            }
            setActiveTask(null)
        }}
        >
        <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize={30} >
            <div className="m-4">
                <TaskTree nodes={taskTree} isSelectedDate={ selectedTime!= ""} selectedTask={handleAssign}/>
            </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={70} className="flex flex-row">
            <TimeLine onSelected={(time)=>{setselectedTime(time)}} date={selectedDate}/>
            <div className="p-4 border-l">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
              />
            </div>
        </ResizablePanel>
        </ResizablePanelGroup>
        {/* <DragOverlay>
        {activeTask && <TaskDragPreview task={activeTask} />}
        </DragOverlay> */}
        </DragDropProvider>
        </>

    )
    
}