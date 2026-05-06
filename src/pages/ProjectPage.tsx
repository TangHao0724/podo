import { Button } from "../components/ui/button";
import { useSavedata } from "../store";
import type { Task ,DoneType } from "../type";
import { ProjectCard } from "../components/Project/ProjectCard";
import { useState } from "react";
import { SlNote } from "react-icons/sl";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/ui/resizable";

export function ProjectPage(){
    const appData = useSavedata((state) => state.appData);
    const addTask = useSavedata((state) => state.addTask);
    const [selectedProject , setSelectedProject] = useState<{task: Task, child: Task[] | null}>();
    const [isOpen,setIsOpen] = useState<boolean>(false); 
    const test:Task= {
    id:crypto.randomUUID(),
    parentId:null,
    title: "react Podo",
    note: "完成專案",
    createdAt: new Date().toISOString(),
    scheduledDate : null,
    estimatedSessions: 10,
    doneTypeId: 2,
    sessions: [],
    order : 0,
    };
    function onclick(task: Task){
    addTask(task);
    }
    return(
        <>
            <h1 >這裡是專案頁面</h1>
            <h1>目前任務：</h1>
            <ResizablePanelGroup orientation="horizontal">
                <ResizablePanel defaultSize={100} minSize={50}>
                    <div className="grid grid-cols-4 gap-4 ">
                        {appData.tasks.map((item) => (
                        <ProjectCard mainTask={item} child ={[]} onClick={(task, child) => setSelectedProject({ task, child})}></ProjectCard>
                        ))}
                    </div>
                </ResizablePanel>

                {isOpen && (
                    <>
                    <ResizableHandle />
                    <ResizablePanel defaultSize={35} minSize={25} maxSize={50}>
                        側欄佔位
                    </ResizablePanel>
                    </>
                )}
            </ResizablePanelGroup>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50
                            w-14 h-14 rounded-br-3xl rounded-tl-3xl shadow-lg
                            bg-primary text-primary-foreground
                            flex items-center justify-center
                            text-2xl hover:scale-105 transition-transform"
                >
            <SlNote />
            </button>
            <Button size="lg" variant="outline" onClick ={() =>{onclick(test)}}>
                addTask
            </Button>
        </>
    )

}