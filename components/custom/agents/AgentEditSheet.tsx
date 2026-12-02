'use client'
import React, { useEffect, useState } from 'react'
import {
    Sheet,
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
import { Plug, Plus, Shuffle, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

type Props = {
    children: any,
    agentConfig: CreatedAgentType | null,
    setUpdatedAgent: any
}

type EditableTools = {
    name: string,
    connected: boolean
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const TIME_RE = /^\d{2}:\d{2}$/

const DEFAULT_SCHEDULE = {
    frequency: 'once',          // once = manual, daily / weekly / monthly = recurring
    time: '09:00',
    daysOfWeek: [] as number[], // 0 = Sun ... 6 = Sat (weekly only)
    dayOfMonth: null as number | null, // 1-31 (monthly only)
    timezone: 'UTC',
}

// Build the tools list shown in the sheet from the agent's saved tools (["gmail"])
const toEditableTools = (agent: CreatedAgentType | null): EditableTools[] =>
    ((agent?.tools ?? []) as string[]).map((name) => ({ name, connected: true }))

const AgentEditSheet = ({ children, agentConfig, setUpdatedAgent }: Props) => {

    const [open, setOpen] = useState(false)
    const [draftAgent, setDraftAgent] = useState<CreatedAgentType | null>(agentConfig);
    const [skillInput, setSkillInput] = useState('');
    const [tools, setTools] = useState<EditableTools[]>(toEditableTools(agentConfig));

    // Keep the draft in sync when a different agent is passed in
    useEffect(() => {
        setDraftAgent(agentConfig)
        setTools(toEditableTools(agentConfig))
        setSkillInput('')
    }, [agentConfig])

    // ---------- helpers ----------
    const handleShuffleImage = () => {
        const randomSeed = crypto.randomUUID();
        const newImageUrl = `https://api.dicebear.com/11.x/gaze/svg?seed=${randomSeed}`;
        setDraftAgent((prev:any)=>({
            ...prev,
            agentImage: newImageUrl
        }))
    }

    const updateDraft = (key: string, value: any) => {
        setDraftAgent((prev:any)=>({
            ...prev, 
            [key]: value
        }))
    }

    // ---------- schedule ----------
    // Merge with defaults so null / missing values never break the inputs
    const schedule = { ...DEFAULT_SCHEDULE, ...((draftAgent?.schedule as any) ?? {}) }
    schedule.daysOfWeek = schedule.daysOfWeek ?? []

    // Run type is derived from frequency, so no extra database field is needed
    const runType: 'manual' | 'recurring'  =
        !schedule.frequency || schedule.frequency === 'once' ? 'manual' : 'recurring'

    const updateSchedule = (patch: Record<string, any>) =>
        updateDraft('schedule', { ...schedule, ...patch })

    const changeRunType = (type: string) => {
        if (type === 'manual') {
            updateSchedule({ frequency: 'once', daysOfWeek: [], dayOfMonth: null })
        } else {
            updateSchedule({
                frequency: 'daily',
                time: TIME_RE.test(schedule.time) ? schedule.time : '09:00',
                daysOfWeek: [],
                dayOfMonth: null,
            })
        }
    }

    const changeFrequency = (frequency: string) =>
        updateSchedule({
            frequency,
            daysOfWeek: frequency === 'weekly' ? (schedule.daysOfWeek.length ? schedule.daysOfWeek : [1]) : [],
            dayOfMonth: frequency === 'monthly' ? (schedule.dayOfMonth ?? 1) : null,
        })

    const toggleDay = (day: number) => {
        const next = schedule.daysOfWeek.includes(day)
            ? schedule.daysOfWeek.filter((d: number) => d !== day)
            : [...schedule.daysOfWeek, day].sort()
        updateSchedule({ daysOfWeek: next })
    }

    // ---------- skills ----------
    const addSkill = () => {
        if(!draftAgent || !skillInput.trim()) return;
        const existingSkills = draftAgent.skills ?? [];
        if(existingSkills.includes(skillInput.trim())) return;
        updateDraft("skills", [...existingSkills, skillInput.trim()]);
        setSkillInput('');
    }

    const removeSkill = (skillToRemove:string) => {
        if(!draftAgent) return;
        updateDraft(
            "skills", 
            (draftAgent.skills ?? []).filter((skill: string)=> skill !== skillToRemove)
        )
    }

    // ---------- tools ----------
    const toggleTools = (index:number) => {
        setTools((prev) =>
            prev.map((tool, toolIndex) =>
                toolIndex === index ? { ...tool, connected: !tool.connected } : tool
            )
        )
    }

    const connectedCount = tools.filter((t) => t.connected).length

    // ---------- submit / cancel ----------
   const handleSubmit = (e:any ) => {
    e.preventDefault()

    if (!draftAgent) return

    setUpdatedAgent({
        ...draftAgent,
        tools: tools
            .filter(tool => tool.connected)
            .map(tool => tool.name)
    })

    toast.add({
        type: 'success',
  title: "Agent updated",
  
})
    setOpen(false)
}

    const handleCancel = () => {
        setDraftAgent(agentConfig)
        setTools(toEditableTools(agentConfig))
        setSkillInput('')
        setOpen(false)
    }

    const skills: string[] = draftAgent?.skills ?? []

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger >{children}</SheetTrigger>
            <SheetContent className="flex flex-col h-full">
                <form onSubmit={handleSubmit} className='flex flex-col min-h-0 flex-1'>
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

                <ScrollArea className='flex-1 min-h-0'>
                  <div className='p-5 space-y-5'>

                    {/* Agent image */}
                    <section className='flex flex-row gap-3 items-center p-3 border rounded-2xl bg-gray-50'>
                        <div>
                            <img src={draftAgent?.agentImage ?? ''} alt={draftAgent?.name ?? ''} 
                            width={80} height={80} className='bg-slate-200 size-20 border rounded-xl p-1'/>
                        </div>
                        <div className='space-y-1'>
                            <p className='font-medium'>Agent Image</p>
                            <p className='text-xs text-muted-foreground'>Shuffle to generate new look</p>
                            <Button type='button' variant={'outline'} className={'mt-1'} onClick={handleShuffleImage}><Shuffle/>Shuffle Image</Button>
                        </div>         
                    </section>

                    {/* Name */}
                    <section className='space-y-2'>
                        <label className='text-sm font-medium'>Agent Name</label>
                        <Input value={draftAgent?.name ?? ''}
                        onChange={(e)=>updateDraft('name', e.target.value)}
                        placeholder='Give your Agent name'/>
                    </section>

                    {/* Objective */}
                    <section className='space-y-2 flex flex-col'>
                        <label className='text-sm font-medium'>Objective</label>
                        <textarea value={draftAgent?.objective ?? ''}
                        onChange={(e)=>updateDraft('objective', e.target.value)}
                        placeholder='Write your Agent objective'
                        rows={3}
                        className='border rounded-lg p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'/>
                    </section>

                    {/* Instructions */}
                    <section className='space-y-2 flex flex-col'>
                        <label className='text-sm font-medium'>Instructions</label>
                        <textarea value={draftAgent?.instructions ?? ''}
                        onChange={(e)=>updateDraft('instructions', e.target.value)}
                        placeholder='Write your Agent instructions'
                        rows={6}
                        className='border rounded-lg p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'/>                        
                    </section>

                    {/* Schedule */}
                    <section className='border p-4 rounded-2xl'>
                        <label className='font-medium'>Schedule</label>
                        <p className='text-xs text-muted-foreground'>
                            Choose when and how often this agent runs</p>

                        <div className='grid grid-cols-2 gap-4 mt-4'>
                            <div className='flex flex-col'>
                                <label className='text-sm'>Run Type</label>
                                <select value={runType}
                                onChange={(e)=>changeRunType(e.target.value)}
                                className='border rounded-md px-3 py-2 mt-1 text-sm'>
                                    
                                    <option value='manual'>Manual</option>
                                    <option value='recurring'>Recurring</option>
                                </select>
                            </div>
                            <div className='flex flex-col'>
                                <label className='text-sm'>Time</label>
                                <input type='time'
                                disabled={runType === 'manual'}
                                value={TIME_RE.test(schedule.time) ? schedule.time : ''}
                                onChange={(e)=>updateSchedule({ time: e.target.value })}
                                className='border rounded-md px-3 py-2 mt-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed'/>
                            </div>
                        </div>

                        <div className='flex flex-col mt-4'>
                            <label className='text-sm'>Frequency</label>
                            <select
                            disabled={runType === 'manual' || schedule.frequency === 'hourly'}
                            value={runType === 'recurring' ? schedule.frequency : ''}
                            onChange={(e)=>changeFrequency(e.target.value)}
                            className='border rounded-md px-3 py-2 mt-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed'>
                                {runType === 'manual' && <option value=''>Not needed for manual runs</option>}
                                <option value='daily'>Daily</option>
                                <option value='weekly'>Weekly</option>
                                <option value='monthly'>Monthly</option>
                                <option value='hourly'>Hourly</option>
                            </select>
                        </div>

                        {runType === 'recurring' && schedule.frequency === 'weekly' && (
                            <div className='mt-4'>
                                <label className='text-sm'>On these days</label>
                                <div className='flex flex-wrap gap-2 mt-2'>
                                    {DAYS.map((label, day) => (
                                        <button key={label} type='button' onClick={()=>toggleDay(day)}
                                        className={cn(
                                            'rounded-full border px-3 py-1 text-xs transition-colors',
                                            schedule.daysOfWeek.includes(day)
                                                ? 'border-foreground bg-foreground text-background'
                                                : 'hover:bg-muted'
                                        )}>
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {runType === 'recurring' && schedule.frequency === 'monthly' && (
                            <div className='flex flex-col mt-4'>
                                <label className='text-sm'>Day of the month</label>
                                <select value={schedule.dayOfMonth ?? 1}
                                onChange={(e)=>updateSchedule({ dayOfMonth: Number(e.target.value) })}
                                className='border rounded-md px-3 py-2 mt-1 text-sm w-28'>
                                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {runType === 'recurring' && schedule.frequency === 'hourly' && (
    <p className="text-xs text-muted-foreground mt-4">
        This agent will run every hour.
    </p>
)}

                        {runType === 'recurring' && (
                            <p className='text-xs text-muted-foreground mt-4'>Timezone: {schedule.timezone}</p>
                        )}
                    </section>

                    {/* Skills */}

                    
                    <section className='space-y-2'>
                        <div>
                            <label className='text-sm font-medium'>Skills</label>
                            <p className='text-xs text-muted-foreground'>Add or remove capabilities this agent should use.</p>
                        </div>

                        <div className='flex flex-wrap gap-2 border rounded-xl p-3 min-h-14'>
                            {skills.length === 0 && (
                                <span className='text-xs text-muted-foreground'>No skills added yet</span>
                            )}
                            {skills.map((skill) => (
                                <span key={skill}
                                className='flex items-center gap-1 rounded-full border bg-muted/50 px-3 py-1 text-xs'>
                                    {skill}
                                    <button type='button' onClick={()=>removeSkill(skill)}
                                    aria-label={`Remove ${skill}`}
                                    className='text-muted-foreground hover:text-foreground'>
                                        <X className='h-3 w-3'/>
                                    </button>
                                </span>
                            ))}
                        </div>

                        <div className='flex gap-2'>
                            <Input value={skillInput}
                            onChange={(e)=>setSkillInput(e.target.value)}
                            onKeyDown={(e)=>{
                                if(e.key === 'Enter'){
                                    e.preventDefault() // don't submit the whole form
                                    addSkill()
                                }
                            }}
                            placeholder='Add a skill'/>
                            <Button type='button' variant={'outline'} onClick={addSkill}>
                                <Plus className='h-4 w-4'/>Add
                            </Button>
                        </div>
                    </section>

                    {/* Connected tools */}
                    <section className='space-y-2'>
                        <div>
                            <label className='text-sm font-medium'>Connected tools</label>
                            <p className='text-xs text-muted-foreground'>
                                {connectedCount} of {tools.length} connected
                            </p>
                        </div>

                        {tools.length === 0 && (
                            <p className='text-xs text-muted-foreground border rounded-xl p-3'>
                                This agent doesn&apos;t use any tools.
                            </p>
                        )}

                        {tools.map((tool, index) => (
                            <div key={tool.name}
                            className='flex items-center justify-between border rounded-xl p-3'>
                                <div className='flex items-center gap-3'>
                                    <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-muted'>
                                        <Plug className='h-4 w-4'/>
                                    </div>
                                    <div>
                                        <p className='text-sm font-medium'>{tool.name}</p>
                                        <p className={cn('text-xs', tool.connected ? 'text-green-600' : 'text-muted-foreground')}>
                                            {tool.connected ? 'Connected' : 'Not connected'}
                                        </p>
                                    </div>
                                </div>
                                <Button type='button' variant={'outline'} size={'sm'}
                                onClick={()=>toggleTools(index)}>
                                    {tool.connected ? 'Disconnect' : 'Connect'}
                                </Button>
                            </div>
                        ))}
                    </section>

                    {/* Output format */}
                    <section className='space-y-2 flex flex-col'>
                        <label className='text-sm font-medium'>Output format</label>
                        <textarea value={draftAgent?.outputFormat ?? ''}
                        onChange={(e)=>updateDraft('outputFormat', e.target.value)}
                        placeholder='Describe how the result should look'
                        rows={4}
                        className='border rounded-lg p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'/>
                    </section>

                  </div>
                </ScrollArea>

                <SheetFooter className='border-t py-4'>
                    <div className='flex gap-2 justify-end w-full'>
                    <Button type='button' variant={'outline'} onClick={handleCancel}>Cancel</Button>
                    <Button type='submit' className={'bg-purple-700'}>Save Changes</Button>
                    </div>
                </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}

export default AgentEditSheet