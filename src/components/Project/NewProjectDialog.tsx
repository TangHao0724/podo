import { SlNote } from "react-icons/sl";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { useState } from "react";

import { useSavedata } from "../../store";

type FormData = {
    title: string,
    note : string,
}

export function NewProjectDialog() {
    const [data,setData] = useState<FormData>({title:"未命名任務",note:""});
    const [open, setOpen] = useState(false);
    const addTask = useSavedata((state) => state.addTask);
    const tasks = useSavedata((state) => state.appData.tasks);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button size="lg" variant="default" className="max-w-full">
            <SlNote />新增專案
          </Button> }>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>新建任務</DialogTitle>
            <DialogDescription>
                建立一個新任務，用於管理、拆分一個專案的內容。
            </DialogDescription>
          </DialogHeader>
                <Label htmlFor="title">任務標題</Label>
                <Input id="title" name="title" value={data.title} 
                onChange={(e) => setData({...data, title: e.target.value })
                }  />

                <Label htmlFor="note">備註</Label>
                <Textarea name="note" placeholder="有什麼需要備註的？" 
                onChange={(e) => setData({...data,note:e.target.value})
                }/>
          <DialogFooter>
            <DialogClose >
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={() =>{
                if (!data.title.trim()) return 

                addTask({
                    id:crypto.randomUUID(),
                    parentId: null,
                    title: data.title,
                    note: data.note,
                    createdAt:new Date().toISOString(),
                    scheduledDate:null, 
                    estimatedSessions:0,// 父任務的預計番茄中為子任務的預計加總，所以當添加子任務時父任務的也需更動
                    countTypeId : null,
                    doneTypeId: null,
                    sessions:[],
                    order: (tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) : 0) + 1
                });
                setData({ title: "未命名任務", note: "" })
                setOpen(false);
            }}>儲存</Button>
          </DialogFooter>   
        </DialogContent>
    </Dialog>
  )
}