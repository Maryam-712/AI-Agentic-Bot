import { NextRequest, NextResponse } from "next/server";
import {GoogleGenAI, ThinkingLevel} from  '@google/genai'
import { AgentConfigSystemPrompt } from "@/data/Prompt";
import { AgentConfigRespSchema } from "@/data/ResponseSchema";
import { AgentConfig, db, tools } from "@/db";
import { currentUser } from "@clerk/nextjs/server";

export const POST = async(req: NextRequest) => {
    const {prompt} = await req.json();
    const user = await currentUser();

    if(!prompt.trim()){
        return NextResponse.json(
            {error: "Prompt is required"}, 
            {status: 400})
    }

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

    try {

        const aiTools = await db.select({
            slug: tools.slug
        }).from(tools)

        const ai = new GoogleGenAI({apiKey});

        const res = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: AgentConfigSystemPrompt.replace("{USER_PROMPT}", prompt).
            replace('{Available_tools}',aiTools.toString()),
            config:{
                thinkingConfig:{thinkingLevel:ThinkingLevel.HIGH},
                responseMimeType: 'application/json',
                responseJsonSchema: AgentConfigRespSchema
            }
        })

        const aiOutput = JSON.parse(res.text??'{}')
        if(aiOutput.status === "ready"){
            const agentId = crypto.randomUUID();
            const dbResult =await db.insert(AgentConfig).values({
                ...aiOutput.config,
                agentImage:'https://api.dicebear.com/11.x/gaze/svg?seed='+agentId,
                agentId: agentId,
                userEmail: user?.primaryEmailAddress?.emailAddress
            }).returning();
            return NextResponse.json({...dbResult[0], status_:'ready'})
        }

        return NextResponse.json(JSON.parse(res.text??'{}'))
    } catch (error) {
        console.log(error)
        return NextResponse.json({error: error}, {status: 500})
    }
}
