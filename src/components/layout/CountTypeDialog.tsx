import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { SlSettings } from "react-icons/sl";
import { useSavedata } from "../../store";
import type { CountType } from "../../type";
import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";

type Props = {
    isedit : boolean,
    editData: CountType|null,
}

export  function CountTypeDialog({isedit , editData}:Props){
    if (isedit && editData === null) return;
    const [open,setOpen]=useState(false);
    const settings = useSavedata((state) => state.appData.settings);
    const updateSetting = useSavedata((state) => state.updateSettings);
    const idLength = isedit  
        ? editData!.id
        : (settings.countTypes.length > 0 ? Math.max(...settings.countTypes.map(t => t.id)) : 0) + 1 ;
    const type = isedit
    ? { title : "設定計時類型" , desc: "調整計時類型內容。" }
    : { title : "新增計時類型" , desc: "建立一個新的計時類型以貼近自己。" } ;
    const [data , setData] = useState<CountType>(
        editData 
        ?? {id: idLength ,label:"未命名",workTime:25,restTime:5,allStops:2,stopSec:120}
    )

    function onDelete() {
      const editTypes = settings.countTypes.filter((i) => i.id !== data.id );
      updateSetting({...settings,countTypes: editTypes});
    }
    
    return(
    <Dialog open={open} onOpenChange={setOpen} >
        <DialogTrigger render={<Button size={isedit? "icon-sm" : "sm"} variant="default" className="max-w-full">
            {isedit ? <SlSettings />:"設定計時類型"}
          </Button> }>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{type.title}</DialogTitle>
            <DialogDescription>
                {type.desc}
            </DialogDescription>
          </DialogHeader>
                <Label htmlFor="label">標題</Label>
                <Input id="label" name="label" value={data.label} 
                onChange={(e) => setData({...data, label: e.target.value })
                }  />
                <Label htmlFor="workTime">工作分鐘數</Label>
                <Input type="number" id="workTime" name="workTime" value={data.workTime} 
                  onChange={(e) => setData({...data, workTime: parseInt(e.target.value) })
                }  />
                <Label htmlFor="restTime">休息分鐘數</Label>
                <Input type="number" id="restTime" name="restTime" value={data.restTime} 
                  onChange={(e) => setData({...data, restTime: parseInt(e.target.value) })
                }  />
                <Label htmlFor="allStops">可暫停次數</Label>
                <Input type="number" id="allStops" name="allStops" value={data.allStops} 
                  onChange={(e) => setData({...data, allStops: parseInt(e.target.value) })
                }  />
                <Label htmlFor="stopSec">每次暫停秒數</Label>
                <Input type="number" id="stopSec" name="stopSec" value={data.stopSec} 
                  onChange={(e) => setData({...data, stopSec: parseInt(e.target.value) })
                }  />
          <DialogFooter>
            <DialogClose >
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={() =>{
                if (!data.label.trim()) return 
                if(isedit){
                  const editTypes = settings.countTypes.map((i) => i.id === data.id ? {...i,...data} : i);
                  updateSetting({...settings,countTypes: editTypes});
                }else{
                  const newTypes = [...settings.countTypes, data];
                  updateSetting({...settings,countTypes: newTypes});
                }
                
                setData({id: 0 ,label:"未命名",workTime:25,restTime:5,allStops:2,stopSec:120})
                setOpen(false);
            }}>儲存</Button>
            {isedit && (<ConfirmDialog title={data.label} onConfirm={onDelete} />)}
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