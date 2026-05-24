import type { Task, TaskNode } from "../../type"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion"
import { Button } from "../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { useDraggable } from '@dnd-kit/react'
import { RiAddFill } from "react-icons/ri";
type TreeProps = {
    nodes : TaskNode[]
    isSelectedDate :boolean ,
    selectedTask: (task:Task) =>void
}
export function TaskTree({nodes,isSelectedDate,selectedTask}:TreeProps){
    return(
        <>
            {nodes.length > 0 
            ? nodes.map((i)=> <TaskCard key={i.id} node={i} isSelectedDate={isSelectedDate} selectedTask={(task)=>selectedTask(task)}/> )
            : <h1>沒有專案，請回專案頁建立</h1>
            }
        </>
    )
}
type DraggableChildProps = {
    task : Task,
    isSelectedDate : boolean,
    selectedTask: (task:Task) =>void
}
function DraggableChild({ task ,isSelectedDate, selectedTask}: DraggableChildProps) {
  const { children, ...pureTask } = task as TaskNode
  const { ref } = useDraggable({
    id: pureTask.id,
    data: { task: pureTask }
  })

  return (
    <div ref={ref} className="flex flex-row items-center gap-2 p-2 cursor-grab">
      <h3>{pureTask.title}</h3>
      <span>{`${pureTask.sessions.length} / ${pureTask.estimatedSessions}`}</span>
      {isSelectedDate && (<Button size="icon-xs" onClick={()=>{selectedTask(task)}}><RiAddFill /></Button>)}
    </div>
  )
}
type CardProps = {
    node : TaskNode
    isSelectedDate :boolean,
    selectedTask: (task:Task) =>void
}
function TaskCard({node,isSelectedDate,selectedTask}:CardProps){
    const {children,...task} = node;
    return(

        <Card key={node.id}>
            <CardHeader>
                <CardTitle>{node.title}</CardTitle>
                <CardDescription>{node.note}</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion defaultValue={["childTask"]} >
                <AccordionItem value="childTask">
                    <AccordionTrigger>子任務</AccordionTrigger>
                    <AccordionContent>
                        {node.children.length > 0 
                        ? node.children.map((i) => (
                            <DraggableChild key={i.id} task={i} isSelectedDate ={isSelectedDate} selectedTask={(task)=>{selectedTask(task)}}/>
                        ))
                        :(
                            <div className="w-max p-2 flex flex-row m-4">
                                <h3 className="m-1">尚未建立任何子任務，請回專案頁建立</h3>
                            </div>
                        )
                        }
                    </AccordionContent>
                </AccordionItem>
                </Accordion>
            </CardContent>
        </Card>
    )
}