import { useSavedata } from "../store";
import type { Task ,DoneType } from "../type";

import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/ui/resizable";
import { NewProjectDialog } from "../components/Project/NewProjectDialog";
import { ProjectCard } from "../components/Project/ProjectCard";

export function ProjectPage(){
    const appData = useSavedata((state) => state.appData);
    const addTask = useSavedata((state) => state.addTask);
    const [selectedProject , setSelectedProject] = useState<{task: Task, child: Task[] | null}>();
    const [isOpen,setIsOpen] = useState<boolean>(false); 

    function onclick(task: Task){
    addTask(task);
    }
    return(
        <div className="relative h-full flex flex-col">
            <div className="flex-1 overflow-y-auto p-4">
                <h1 >這裡是專案頁面</h1>
                <h1>目前任務：</h1>
                <ResizablePanelGroup orientation="horizontal">
                    <ResizablePanel defaultSize={100} minSize={50}>
                        <div className={`grid gap-4  ${isOpen
                        ? 'grid-cols-[repeat(auto-fill,minmax(280px,1fr))]'
                        : 'grid-cols-[repeat(auto-fill,minmax(280px,1fr))]'
                        }`}>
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
            </div>
                    
            <NewProjectDialog />
        </div>
    )

}
