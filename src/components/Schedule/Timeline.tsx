import { generateTimeSlots } from "../../lib/scheduleUtils"
import { useDroppable } from '@dnd-kit/react'
import { useSavedata } from "../../store"

type TimeProps = {
  onSelected: (scheduledAt: string) => void  // 改回傳 ISO string
  date: Date
}

export function TimeLine({ onSelected, date }: TimeProps) {
  const minimalTime = useSavedata(s => s.appData.settings.minimalTime);
  const slots = generateTimeSlots(1,date,6,23);
  console.log("slots",slots);

  return (
    <div className="flex-1 h-full overflow-y-auto"> 
      {slots.map((i) => (
        <MinimalBlock
          key={i.time}
          isHead={(i.min % (minimalTime * 5)) === 0}
          isOccupied={false}
          timeString={i.time}
          datetime={i.dateTime}
          onSelected={onSelected}
        />
      ))}
    </div>
  )
}

type BlockProps = {
    isHead: boolean,
    isOccupied:boolean
    timeString: string,
    datetime: Date,
    onSelected: (timeString:string) => void,
}

function MinimalBlock({isHead,isOccupied,timeString,datetime,onSelected}: BlockProps){
    const isoString = datetime.toISOString()
    const {ref} = useDroppable({
        id: isoString,
        disabled: isOccupied,
        data: { scheduledAt: isoString  }
    })
    return(
        <div ref={ref} className="flex flex-wrap">
            <div className={`relative p-1 m-1 border rounded-xl overflow-hidden ${isHead ? "w-5/12" : "w-4/12"}`}>
            <button 
                onClick={() => onSelected(isoString)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                aria-label="查看任務詳情"
            />
            </div>
            {isHead && (<span>{timeString}</span>)}

        </div>

    )
}