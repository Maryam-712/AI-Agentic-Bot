import { NextRequest, NextResponse } from "next/server";
import {GoogleGenAI, ThinkingLevel} from  '@google/genai'
import { AgentConfigSystemPrompt } from "@/data/Prompt";
import { AgentConfigRespSchema } from "@/data/ResponseSchema";

export const POST = async(req: NextRequest) => {
    const {prompt} = await req.json();

    if(!prompt.trim()){
        return NextResponse.json(
            {error: "Prompt is required"}, 
            {status: 400})
    }

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

    try {
        const ai = new GoogleGenAI({apiKey});

        const res = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: AgentConfigSystemPrompt.replace("{USER_PROMPT}", prompt),
            config:{
                thinkingConfig:{thinkingLevel:ThinkingLevel.HIGH},
                responseMimeType: 'application/json',
                responseJsonSchema: AgentConfigRespSchema
            }
        })

        return NextResponse.json(JSON.parse(res.text??'{}'))
    } catch (error) {
        console.log(error)
        return NextResponse.json({error: error}, {status: 500})
    }
}
