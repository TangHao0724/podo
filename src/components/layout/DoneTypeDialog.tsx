import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { SlSettings } from "react-icons/sl";
import { useSavedata } from "../../store";
import type { DoneType } from "../../type";
import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";

type Props = {
    isedit : boolean,
    editData: DoneType|null,
}

export  function DoneTypeDialog({isedit , editData}:Props){
    if (isedit && editData === null) return;
    const [open,setOpen]=useState(false);
    const settings = useSavedata((state) => state.appData.settings);
    const updateSetting = useSavedata((state) => state.updateSettings);
    const idLength = isedit  
        ? editData!.id
        : (settings.doneTypes.length > 0 ? Math.max(...settings.doneTypes.map(t => t.id)) : 0) + 1 ;
    const type = isedit
    ? { title : "設定完成類型" , desc: "變更名稱。" }
    : { title : "新增完成類型" , desc: "建立一個新的計時類型以符合習慣。" } ;
    const [data , setData] = useState<DoneType>(
        editData 
        ?? {id: idLength ,title:"未命名"}
    );

    function onDelete() {
      const editTypes = settings.doneTypes.filter((i) => i.id !== data.id );
      updateSetting({...settings,doneTypes: editTypes});
    }
    
    return(
    <Dialog open={open} onOpenChange={setOpen} >
        <DialogTrigger render={<Button size={isedit? "icon-sm" : "sm"} variant="default" className="max-w-full">
            {isedit ? <SlSettings />:"新增完成類型"}
          </Button> }>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{type.title}</DialogTitle>
            <DialogDescription>
                {type.desc}
            </DialogDescription>
          </DialogHeader>
                <Label htmlFor="title">標題</Label>
                <Input id="title" name="title" value={data.title} 
                onChange={(e) => setData({...data, title: e.target.value })
                }  />

          <DialogFooter>
            <DialogClose >
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={() =>{
                if (!data.title.trim()) return 
                if(isedit){
                  const editTypes = settings.doneTypes.map((i) => i.id === data.id ? {...i,...data} : i);
                  updateSetting({...settings,doneTypes: editTypes});
                }else{
                  const newTypes = [...settings.doneTypes, data];
                  updateSetting({...settings,doneTypes: newTypes});
                }
                
                setData({id: 0 ,title:"未命名"})
                setOpen(false);
            }}>儲存</Button>
            {isedit && (<ConfirmDialog title={data.title} onConfirm={onDelete} />)}
          </DialogFooter>   
        </DialogContent>
    </Dialog>
    )
}
type ConfirmProps={
  title: string,
  onConfirm :() => void
}

function ConfirmDialog( {title,onConfirm} : ConfirmProps){
  return(
    <AlertDialog>
      <AlertDialogTrigger >
        <Button variant="destructive">刪除</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>確認要刪除{title}</AlertDialogTitle>
          <AlertDialogDescription>
            刪除會將所有資料立刻移除，並且無法救回。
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