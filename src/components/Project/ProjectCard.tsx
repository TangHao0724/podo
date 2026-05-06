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

type Props = {
    mainTask : Task,
    child: Task[] | null
    onClick: (task:Task , child:Task[] | null) => void
}
//這裡放置parentid == null 的任務card
export function ProjectCard(task :Props) {
    
    const currentStatus = useSavedata(
        (state) => state.appData.settings.doneTypes
    ).find(t => t.id === task.mainTask.doneTypeId);

    return (
    <Card className="w-full max-w-sm">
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
        <p className="text-start">{ "番茄執行數" + `${task.mainTask.sessions.length} / ${task.mainTask.estimatedSessions}`}</p>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button className="w-full" onClick={() => task.onClick(task.mainTask , task.child )}>
          查看專案細項
        </Button>
      </CardFooter>
    </Card>
  )
}
