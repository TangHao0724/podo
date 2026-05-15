import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useSavedata } from "../../store";
import { useMemo, useState, } from "react";
import { Button } from "../ui/button";
import { SlWrench } from "react-icons/sl";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Label } from "../ui/label";
import { CountTypeDialog } from "./CountTypeDialog";
import { DoneTypeDialog } from "./DoneTypeDialog";
import { exportAppData, importAppData } from "../../lib/settingUtils";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const minimalTime = [
    {label:"1",value:"1"},
    {label:"2",value:"2"},
    {label:'5',value:"5"},
    {label:"10",value:"10"},
]
export function SettingDialog(){
    const appData = useSavedata((state) => state.appData);
    const settings = useSavedata((state)=> state.appData.settings);
    const updateSetting = useSavedata((state) => state.updateSettings);
    const importData = useSavedata(s => s.importData);
    const [error, setError] = useState<string | null>(null)
    const countTypes = useMemo(() => {
        return settings.countTypes; 
    }, [settings.countTypes]);
    const doneTypes = useMemo(() => {
        return settings.doneTypes;
    }, [settings.doneTypes]);

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        
        importAppData(
            file,
            (data) => {
            importData(data)         // 寫入 store
            setError(null)
            alert('匯入成功')
            },
            (msg) => setError(msg)
        )
        e.target.value = ''
    }


    return(
        <Dialog>
            <DialogTrigger render={<Button size="icon-lg"><SlWrench /></Button>}/>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>設定與匯出</DialogTitle>
                    <DialogDescription>
                        新增、修改狀態。以及匯出紀錄。
                    </DialogDescription>
                </DialogHeader>
                <Label>計時類型：</Label>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="w-5">ID</TableHead>
                        <TableHead>名稱</TableHead>
                        <TableHead>工作分鐘數</TableHead> 
                        <TableHead>休息分鐘數</TableHead>
                        <TableHead>可暫停次數</TableHead>
                        <TableHead>每次暫停秒數</TableHead>
                        <TableHead>設定</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>         
                        {countTypes.map((i) => (
                            <TableRow key={i.id}>
                            <TableCell>{i.id}</TableCell>
                            <TableCell>{i.label}</TableCell>
                            <TableCell>{i.workTime}</TableCell>
                            <TableCell>{i.restTime}</TableCell>
                            <TableCell>{i.allStops}</TableCell>
                            <TableCell>{i.stopSec}</TableCell>
                            <TableCell><CountTypeDialog isedit={true} editData={i}/></TableCell>
                            </TableRow>
                        )
                        )}
                    </TableBody>
                </Table>
                <CountTypeDialog isedit={false} editData={null}/>
                <Label>完成標籤：</Label>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="w-5">ID</TableHead>
                        <TableHead>名稱</TableHead>
                        <TableHead>設定</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>         
                        {doneTypes.map((i) => (
                            <TableRow key={i.id}>
                            <TableCell>{i.id}</TableCell>
                            <TableCell>{i.title}</TableCell>
                            <TableCell><DoneTypeDialog isedit={true} editData={i}></DoneTypeDialog></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <DoneTypeDialog isedit={false} editData={null}></DoneTypeDialog>
                <Label>最小時間單位：</Label>
                <Select items={minimalTime} 
                value={String(settings.minimalTime)} 
                onValueChange={(val) => {
                    // val 是字串，寫入 store 前轉回數字（如果你的 store 需要數字）
                    if( val!){
                        const numericValue = parseInt(val);
                        updateSetting({ ...settings, minimalTime: numericValue });
                    }
                }}>
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="選擇時間單位"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                        {minimalTime.map((item) => (
                            <SelectItem key={item.value} value={String(item.value)}>
                            {item.label}
                            </SelectItem>
                        ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <Label>匯出、載入紀錄：</Label>
                <Button onClick={() => exportAppData(appData)}>
                    匯出備份
                </Button>
                <input
                type="file"
                accept=".json"
                className="hidden"
                id="import-input"
                onChange={handleImport}
                />
                <Button onClick={() => document.getElementById('import-input')?.click()}>
                匯入備份
                </Button>

                {error && (
                <p className="text-destructive text-sm">{error}</p>
                )}
                <DialogFooter>
                    <DialogClose render={<Button variant="outline">退出</Button>} />
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}