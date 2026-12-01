
import React from 'react'
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { CreatedAgentType } from './CreateAgent'
import Image from 'next/image'

type Props = {
    children: any,
    agentConfig: CreatedAgentType | null
}
const AgentEditSheet = ({ children, agentConfig }: Props) => {
    return (
        <Sheet>
            <SheetTrigger >{children}</SheetTrigger>
            <SheetContent>
                <SheetHeader className='border-b py-4 '>
                    <div className='flex gap-3 items-center'>
                        <div>
                            <img src={'/logo.svg'} alt="logo" width={35} height={35} />
                        </div>
                        <div>
                            <SheetTitle>Edit Agent</SheetTitle>
                            <SheetDescription>Make changes to your agent settings.</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <ScrollArea className='p-5'>
                    <section>
                        <div>
                            <img src={agentConfig?.agentImage ?? ''} alt={agentConfig?.name ?? ''} 
                            width={88} height={88} className='bg-slate-200 size-20 border rounded-xl p-3'/>
                        </div>
                    </section>
                </ScrollArea>

                <SheetFooter className='border-t py-4'>
                    <div className='flex gap-2 justify-end w-full'>
                    <Button variant={'outline'}>Cancel</Button>
                    <Button className={'bg-purple-700'}>Save Changes</Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}

export default AgentEditSheet