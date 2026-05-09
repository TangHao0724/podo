import { Button } from "../ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import type { Task } from "../../type";
import { Badge } from "../ui/badge"
import { useSavedata } from "../../store";
import { sumChildSessions, sumChildEstimatedSessions } from "../../lib/taskUtils";
import { useMemo } from "react";
import { TaskConfigDialog } from "./TaskConfigDialog";


type Props = {
    mainTask : Task,
    onClick: (task:Task) => void
}
//這裡放置parentid == null 的任務card
export function ProjectCard(task :Props) {
    const appData = useSavedata((state) => state.appData);
    const currentStatus = appData.settings.doneTypes.find(t => t.id === task.mainTask.doneTypeId);
    const childEstimatedSessions = useMemo<number>(() => {
      return sumChildEstimatedSessions(appData.tasks, task.mainTask.id)
    }, [appData.tasks]);
    const childSessions = useMemo<number>(()=>{
      return sumChildSessions(appData.tasks, task.mainTask.id)
    }, [appData.tasks]);
    return (
    <Card className="w-70 max-w-sm">
      <CardHeader>
        <CardAction>
            <Badge variant="default">{currentStatus?.title ?? "進行中"}</Badge> 
        </CardAction>
        <CardTitle>{task.mainTask.title}</CardTitle>
        <CardDescription>
            {new Date(task.mainTask.createdAt).toLocaleDateString()}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-start text-muted-foreground">{`備註：${task.mainTask.note || "無備註"}`}</p>
        <p className="text-start">{ "番茄執行數" + `${childSessions} / ${childEstimatedSessions}`}</p>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button className="w-9/12" onClick={() => task.onClick(task.mainTask)}>
          查看細項
        </Button>
        <TaskConfigDialog task={task.mainTask} key={task.mainTask.id}/>
      </CardFooter>
    </Card>
  )
}
