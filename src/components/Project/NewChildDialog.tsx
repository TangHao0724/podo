import { SlNote  } from "react-icons/sl";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { useMemo, useState } from "react";

import { useSavedata } from "../../store";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select";
import type { Task } from "../../type";
import { getCountType } from "../../lib/settingUtils";
interface Props {
  parentId: string;
}

export function NewChildDialog(props :Props) {
    const [open, setOpen] = useState(false);
    const addTask = useSavedata((state) => state.addTask);
    const saveData = useSavedata((state) => state.appData);
    const tasks = saveData.tasks;
    const countTypes = useMemo(() => {
        return saveData.settings.countTypes.map((e) => ({
          label: e.label,
          value: e.id
        }));
    }, [saveData.settings.countTypes]);
    const childs =(tasks.filter((e) => e.parentId === props.parentId))
    const order = childs.length > 0 
      ?Math.max(...childs.map(t => t.order)) +1 : 0;
    const createDefultData= ():Task =>({
      id: crypto.randomUUID(),
      parentId : props.parentId,
      title:"未命名任務",
      note:"",
      createdAt: new Date().toISOString(),
      scheduledDate: null,
      estimatedSessions: 0,
      countTypeId: 0,
      doneTypeId: null,
      sessions: [],
      order: order
    });
    const [data,setData] = useState<Task>(createDefultData);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button size="lg" variant="default" className="max-w-full"><SlNote />新增子任務</Button>}>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>新建子任務</DialogTitle>
            <DialogDescription>
                將巨大的專案拆分成小任務完成。
            </DialogDescription>
          </DialogHeader>
                <Label htmlFor="title">標題</Label>
                <Input id="title" name="title" value={data.title} 
                onChange={(e) => setData({...data, title: e.target.value })
                }  />

                <Label htmlFor="note">備註</Label>
                <Textarea name="note" placeholder="有什麼需要備註？" 
                onChange={(e) => setData({...data,note:e.target.value})
                }/>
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

          <DialogFooter>
            <DialogClose >
              <Button variant="outline" onClick={() => setData(createDefultData())}>取消</Button>
            </DialogClose>
            <Button onClick={() =>{
                if (!data.title.trim()) return 

                addTask(data);
                setData(createDefultData());
                setOpen(false);
            }}>儲存</Button>
          </DialogFooter>   
        </DialogContent>
    </Dialog>
  )
}