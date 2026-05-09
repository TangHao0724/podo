import type { CountType ,DoneType} from "../type";

export function getCountType(countTypes:CountType[],id:number) : CountType {
    const nullOrError : CountType = {
        id : -999,
        label : "不存在或者錯誤類型",
        workTime : 0,
        restTime : 0,
        stopSec : 0,
        allStops : 0,
    }
  return countTypes.find(t => t.id === id)  ?? nullOrError;
}
export function getDoneType(doneTypes:DoneType[],id:number |null) : DoneType {
    const nullOrError : DoneType = {
    id : -999,
    title : "不存在或者錯誤類型",

    }
  return doneTypes.find(t => t.id === id) ?? nullOrError;
}