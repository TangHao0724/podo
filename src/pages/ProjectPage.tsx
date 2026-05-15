import { useSavedata } from "../store";
import type { Task } from "../type";
import { getRootTasks } from "../lib/taskUtils";

import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../components/ui/resizable";
import { NewProjectDialog } from "../components/Project/NewProjectDialog";
import { ProjectCard } from "../components/Project/ProjectCard";
import { SideData } from "../components/Project/SideData";


export function ProjectPage(){
    const appData = useSavedata((state) => state.appData);
    const filteredTasks = getRootTasks(appData.tasks);
    const [selectedProject , setSelectedProject] = useState<Task>();
    return(
        <div className="relative h-full flex flex-col">
            <div className="flex-1 overflow-hidden p-4 ">
                <h1 >這裡是專案頁面</h1>
                <h1>目前任務：</h1>
                <ResizablePanelGroup orientation="horizontal">
                    <ResizablePanel defaultSize="100%"  className="overflow-y-auto">
                        <div className={`m-2 grid gap-2  ${selectedProject
                        ? 'grid-cols-[repeat(auto-fill,minmax(290px,1fr))]'
                        : 'grid-cols-[repeat(auto-fill,minmax(290px,1fr))]'
                        }`}>
                            {filteredTasks.map((item) => (
                            <ProjectCard key={item.id} mainTask={item}  onClick={(task) => {
                                setSelectedProject(task);
                            }}></ProjectCard>
                            ))}
                        </div>
                    </ResizablePanel>

                    {selectedProject && (
                        <>
                        <ResizableHandle />
                        <ResizablePanel defaultSize="35%" maxSize="66%">
                            <SideData key={selectedProject.id} task={selectedProject} />
                        </ResizablePanel>
                        </>
                    )}
                </ResizablePanelGroup>    
            </div>
                    
            <NewProjectDialog />
        </div>
    )

}
