import { useEffect, useMemo, useState } from "react"
import { useSavedata } from "../../store"
import type { Task } from "../../type"
import { Button } from "../ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Field, FieldGroup } from "../ui/field"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { SlSettings } from "react-icons/sl";
import { getCountType } from "../../lib/settingUtils"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog"
import { getChildren } from "../../lib/taskUtils"

type Props = {
    task: Task
}
export function TaskConfigDialog({task}:Props){
    const [open, setOpen] = useState(false);
    const updateTask = useSavedata((state)=>state.updateTask);
    const deleteTask = useSavedata((state) => state.deleteTask);
    const saveData = useSavedata((state)=>state.appData);
    const countTypes = useMemo(() => {
        return saveData.settings.countTypes.map((e) => ({
            label: e.label,
            value: e.id
        }));
    }, [saveData.settings.countTypes]);
    const [data,setData] = useState<Task>(task);
    const isRoot : boolean = task.parentId === null;
    useEffect(() => {
      setData(task)
    }, [task])

    function onDelete():void {
      deleteTask(task.id);
      if(isRoot){
        const children = getChildren(saveData.tasks, task.id);   
        children.map(c => deleteTask(c.id));

      }
      setOpen(false);
    }
    return(
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      <form>
        <DialogTrigger render={isRoot 
          ? (<Button size="icon"><SlSettings /></Button>)
          : (<Button variant="outline" size="sm">設定</Button>)
          }>

        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{`更改 ${isRoot ? "專案": "子任務"}`}</DialogTitle>
            <DialogDescription>
              調整、更改或者刪除項目。
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
                <Label htmlFor="title">任務標題</Label>
                <Input id="title" name="title" value={data.title} 
                onChange={(e) => setData({...data, title: e.target.value })
                }  />

                <Label htmlFor="note">備註</Label>
                <Textarea name="note" placeholder="有什麼需要備註？" 
                onChange={(e) => setData({...data,note:e.target.value})
                }/>
                { !isRoot && (<>
                    <Label htmlFor="countType">計時類型</Label>
                    <Select value={getCountType(saveData.settings.countTypes,data.countTypeId ?? 0)} onValueChange={(value) => setData({ ...data, countTypeId: Number(value) })}>
                    <SelectTrigger className="w-full max-w-30">
                        <SelectValue placeholder="選擇計時類型" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                        <SelectLabel>計時類型</SelectLabel>
                        {countTypes.map((item) => (
                            <SelectItem key={item.value} value={String(item.value)}>
                            {item.label}
                            </SelectItem>
                        ))}
                        </SelectGroup>
                    </SelectContent>
                    </Select>
                    <Label htmlFor="note">預計數量</Label>
                    <Input type="number" id="estimatedSessions" name="estimatedSessions" value={data.estimatedSessions} 
                    onChange={(e) => setData({...data, estimatedSessions: parseInt(e.target.value) })
                    }  />
                </>)}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose >
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={() =>{
                updateTask(task.id,data); 
                setOpen(false);
            }}>儲存</Button>
            <ConfirmDialog title={task.title} isRoot={isRoot} onConfirm={onDelete}/>
          </DialogFooter>
        </DialogContent>  
      </form>
    </Dialog>
    </>
 )
}
type ConfirmProps={
  title: string,
  isRoot: boolean,
  onConfirm :() => void
}
function ConfirmDialog( {title,isRoot,onConfirm} : ConfirmProps){
  return(
    <AlertDialog>
      <AlertDialogTrigger >
        <Button variant="destructive">刪除</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確認要刪除{`${isRoot ? "專案" :"任務"} ${title}`}</AlertDialogTitle>
          <AlertDialogDescription>
            刪除會將所有資料立刻移除，並且無法救回。
            {isRoot && `您目前正移除專案${title}，會連同專案下的所有任務完全移除請確認後再進行動作。`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="outline" size="sm">取消</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>確定</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}