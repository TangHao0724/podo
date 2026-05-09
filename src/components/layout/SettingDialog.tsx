import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useSavedata } from "../../store";
import { useState } from "react";
import { Button } from "../ui/button";
import { SlWrench } from "react-icons/sl";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Label } from "../ui/label";
import type { CountType, DoneType } from "../../type";
export function SettingDialog(){
    const settings = useSavedata((state)=> state.appData.settings);
    const updateSetting = useSavedata((state) => state.updateSettings);
    const[isOpen,setIsOpen] = useState(false);
    const [countTypes,setCountTypes] = useState<CountType[]>(settings.countTypes);
    const [doneTypes,setDoneTypes] = useState<DoneType[]>(settings.doneTypes);

    return(
        <Dialog>
            <DialogTrigger render={<Button size="icon-lg"><SlWrench /></Button>}>
            </DialogTrigger>

            <DialogContent className="sm:max-w-sm">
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
                        <TableHead>工作時長</TableHead>
                        <TableHead>休息時長</TableHead>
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
                            <TableCell>{i.restTime}</TableCell>
                            <TableCell><Button>Setting</Button></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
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
                            <TableCell><Button>Setting</Button></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <Label>匯出、載入紀錄：</Label>

                <DialogFooter>
                    <DialogClose render={<Button variant="outline">不儲存並退出</Button>} />
                    <Button>儲存</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}