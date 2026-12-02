import React from 'react'
import { CreatedAgentType } from './CreateAgent'
import { CalendarCheck2, CalendarCheck2Icon, Ellipsis, Pause, Pencil, Play, Trash } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import AgentEditSheet from './AgentEditSheet'

type Props = {
  createdAgent: CreatedAgentType | null,
  setUpdatedAgent: any
}

const NewAgentCard = ({ createdAgent,setUpdatedAgent }: Props) => {
  return (
    <div className='flex gap-3 items-start'>
      <img src={createdAgent?.agentImage} alt={createdAgent?.name}
        width={60} height={60} className='rounded-xl bg-slate-200 ' />
      <div >
        <h2 className='font-medium text-lg flex items-center gap-2'>{createdAgent?.name}
          <span className='text-green-500 text-sm border rounded-sm border-green-300 px-1 '>
            {createdAgent?.status}
          </span>
        </h2>
        <p className='text-sm text-muted-foreground line-clamp-1'>{createdAgent?.description}</p>

        <div className='flex gap-3 text-muted-foreground mt-3 text-sm items-center'>
          <CalendarCheck2Icon width={18}/>
          <span className='text-sm text-muted-foreground'>Next run on {createdAgent?.schedule?.time}</span>
          <h2>Runs {createdAgent?.schedule?.frequency}</h2>
        </div>

      </div>

      <div className='flex items-center text-muted-foreground cursor-pointer '>
        <AgentEditSheet agentConfig={createdAgent} setUpdatedAgent={setUpdatedAgent} >
          <Button variant='ghost' size='icon'>
          <Pencil/>
        </Button>
        </AgentEditSheet>
        
       
        <DropdownMenu>
  <DropdownMenuTrigger>
     <Button variant='ghost' size='icon'>
          <Ellipsis/>
        </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      
      <DropdownMenuItem><Play/>Run Now</DropdownMenuItem>
      <DropdownMenuItem><Pause/>Pause Agent</DropdownMenuItem>
      <DropdownMenuItem><Pencil/>Edit Agent</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
      
      <DropdownMenuItem variant='destructive'><Trash/> Delete Agent</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
      </div>
    </div>
  )
}

export default NewAgentCard