import { Tabs , TabsList , TabsTrigger} from "../ui/tabs";
import { Button } from "../ui/button";
import type { Page } from "../../type";

type Props = {
  current: Page 
  onChange: (page: Page) => void
  canStart: boolean
}

export function BottomNav({ current, onChange ,canStart}: Props) {
  return (
    <div>
        <Tabs defaultValue="overview" value={current} onValueChange={onChange}>
        <TabsList variant="line">
            <TabsTrigger value="project">清單</TabsTrigger>
            <TabsTrigger value="schedule">規劃</TabsTrigger>
        </TabsList>
        </Tabs>
        <Button 
            size="lg" 
            onClick={() => onChange("timer")} 
            disabled={canStart}
        >
            開始計時
      </Button>
    </div>

  )
}

