import { useMemo, useState } from "react";
import { SessionBarContent, TimeLine } from "../components/Schedule/Timeline";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/ui/resizable";
import { useSavedata } from "../store";
import { buildTaskTree } from "../lib/taskUtils";
import { TaskTree } from "../components/Schedule/TaskTree";
import type { Session, Task } from "../type";
import { DragDropProvider, DragOverlay  } from '@dnd-kit/react'
import { Calendar } from "../components/ui/calendar";
import { calcEndAt, isTimeConflict, SLOT_HEIGHT } from "../lib/scheduleUtils";
import { RiCloseLargeLine } from "react-icons/ri";
import { Button } from "../components/ui/button";

export function SchedulePage(){
    const [selectedTime ,setselectedTime] = useState<string>("");
    const [seletedTask,setSeletedTask] = useState<{task: Task, sessionStartAt: string}>();
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const tasks = useSavedata((state) => state.appData.tasks);
    const taskTree = useMemo(() => buildTaskTree(tasks), [tasks]);
    const settings = useSavedata(state => state.appData.settings);
    const addSession = useSavedata((state)=> state.addSession);
    const removeSession = useSavedata(state => state.removeSession);
    const handleAssign = (task: Task) => {
    if (selectedTime) {
        const countType = settings.countTypes
            .find(c => c.id === task.countTypeId);
        const newEndAt = calcEndAt(selectedTime, countType!);
        const hasConflict = isTimeConflict(selectedTime, newEndAt, tasks)
        if (hasConflict) {
            console.warn('時間衝突')
            return
        }
        addSession(task.id, {
                countTypeId: task.countTypeId!,
                startAt: selectedTime,
                endAt: newEndAt,
                completed: null,
                StopTimes: 0
                })
        setselectedTime("");   // 指派完清空
        setSeletedTask(undefined);
    }
    }

    return(
        <>
        <h1>這裡是時間表頁面</h1>
        <DragDropProvider
        onDragStart={( event ) => {
            setActiveTask(event.operation.source?.data?.task ?? null);
        }}  
        onDragEnd={( event ) => {
            if (event.canceled) return;
            const targetTime = event.operation.target?.id as string;
            const sourceTask = event.operation.source?.data?.task as Task;
            const addedStartAt = event.operation.source?.data?.addedStartAt as string;
            const countType = settings.countTypes
            .find(c => c.id === sourceTask.countTypeId);
            console.log(event.operation.target?.id);
            if (!targetTime || !sourceTask || !countType) return
            console.log(event.operation.source?.data?.task);
            //檢索所有任務是否有在該時段有事件，並且取消該次添加
            const newEndAt = calcEndAt(targetTime, countType);
            const hasConflict = isTimeConflict(
                targetTime,
                newEndAt,
                tasks,
                addedStartAt  // 移動時排除自己
            );
            if (hasConflict) {
             // 衝突：中止，給使用者提示
                console.warn('時間衝突，無法放置')
                setActiveTask(null)
                return
            }
            if (addedStartAt) {
                // 移動既有 session
                removeSession(sourceTask.id, addedStartAt)
                addSession(sourceTask.id, {
                countTypeId: sourceTask.countTypeId!,
                startAt: targetTime,
                endAt: newEndAt,
                completed: null,
                StopTimes: 0
                })
            } else {
                // 新增 session
                addSession(sourceTask.id, {
                countTypeId: sourceTask.countTypeId!,
                startAt: targetTime,
                endAt: newEndAt,
                completed: null,
                StopTimes: 0
                })
            }
            setActiveTask(null)
        }}
        >
        <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize={20} >
            <div className="m-4">
                <TaskTree nodes={taskTree} isSelectedDate={ selectedTime!= ""} selectedTask={handleAssign}/>
            </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={80} className="flex flex-row overflow-hidden">
            <TimeLine onSelected={(time)=>{setselectedTime(time)}} date={selectedDate} selectedSession={(sessionData) =>{setSeletedTask(sessionData)}}/>
            <div className="p-4 border-l overflow-y-auto shrink-0 w-64">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                    console.log("selectedDate",date);
                    date && setSelectedDate(date)
                }}
              />
              <div className="flex flex-row">
                <h2>選擇時間：{selectedTime == "" 
                ? "尚未選擇"
                :new Date(selectedTime).toLocaleTimeString('zh-TW', {hour: '2-digit',minute: '2-digit'})
                }</h2>
                {selectedTime  != ""  
                ? (<Button size="icon-xs" onClick={()=>{setselectedTime("")}}><RiCloseLargeLine /></Button>)
                : (<></>)
                }
              </div>
              <div className="flex flex-row">
                <h2>目前選擇任務：</h2>
                <h2>{seletedTask == undefined ? "尚未選擇":seletedTask.task.title}</h2>
                {seletedTask != undefined 
                ? (<Button size="icon-xs" onClick={()=>{setSeletedTask(undefined)}}><RiCloseLargeLine /></Button>)
                : (<></>)
                }
              </div>
              {seletedTask != undefined 
              ? (<Button size="sm" onClick={()=>{
                removeSession(seletedTask.task.id,seletedTask.sessionStartAt);
                setSeletedTask(undefined);
              }}
              >移除選擇任務</Button>)
              : (<></>)
                }
            </div>
        </ResizablePanel>
        </ResizablePanelGroup>
        <DragOverlay>
            {activeTask && (() => {
                const countType = settings.countTypes.find(c => c.id === activeTask.countTypeId)
                if (!countType) return null
                const totalMins = countType.workTime + countType.restTime +
                (countType.allStops * countType.stopSec / 60)
                return (
                <SessionBarContent
                    task={activeTask}
                    countType={countType}
                    isCountUp={true}
                    height={Math.ceil(totalMins) * SLOT_HEIGHT}
                />
                )
            })()}
        </DragOverlay>
        </DragDropProvider>
        </>

    )
    
}