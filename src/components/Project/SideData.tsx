
import type { Task } from "../../type";
import { ChildTaskTable } from "./ChildTaskTable";
import { NewChildDialog } from "./NewChildDialog";
//title , note,scheduleDate , estimatedSessions,

interface Props { task: Task }
export function SideData({ task }:Props){
    //childs
    return(
        <div className="flex flex-col h-screen">
            <div>
                <h3>{task.title}</h3>
                <span>{task.note}</span>
                <span>{task.createdAt}</span>
            </div>
            <div className="m-5">
                <ChildTaskTable taskId={task.id} />
                <NewChildDialog parentId={task.id}/>
            </div>  
        </div>
    )
}