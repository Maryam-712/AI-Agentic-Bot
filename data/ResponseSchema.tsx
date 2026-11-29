import { Type } from "@google/genai";

export const AgentConfigRespSchema = {
    type: Type.OBJECT,
    properties: {
        status: {
            type: Type.STRING,
            enum: ["needs_clarification", "ready"],
        },

       clarificationQuestions: {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING },
            question: { type: Type.STRING },
            type: {
                type: Type.STRING,
                enum: ["single_select", "multi_select", "text", "number", "date", "time"],
            },
            options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
            },
            allowCustom: { type: Type.BOOLEAN },
            customPlaceholder: { type: Type.STRING },
        },
        required: ["id", "question", "type", "options", "allowCustom", "customPlaceholder"],
        propertyOrdering: ["id", "question", "type", "options", "allowCustom", "customPlaceholder"],
    },
},

        config: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },

                description: { type: Type.STRING },

                agentPrompt: { type: Type.STRING },

                schedule: {
                    type: Type.OBJECT,
                    properties: {
                        frequency: {
                            type: Type.STRING,
                            enum: ["once", "hourly", "daily", "weekly", "monthly"],
                        },
                        time: { type: Type.STRING },
                        daysOfWeek: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                enum: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
                            },
                        },
                        dayOfMonth: { type: Type.INTEGER, nullable: true },
                        timezone: { type: Type.STRING },
                    },
                    required: ["frequency", "time", "daysOfWeek", "timezone"],
                    propertyOrdering: [
                        "frequency",
                        "time",
                        "daysOfWeek",
                        "dayOfMonth",
                        "timezone",
                    ],
                },

                maxSteps: { type: Type.INTEGER },

                tools: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.STRING,
                        enum: [
                            "serp_search",
                            "web_search",
                            "browserbase",
                            "gmail",
                            "slack",
                            "notion",
                            "github",
                        ],
                    },
                },

                output: {
                    type: Type.OBJECT,
                    properties: {
                        format: {
                            type: Type.STRING,
                            enum: [
                                "markdown_list",
                                "markdown_report",
                                "summary",
                                "table",
                                "json",
                                "message",
                            ],
                        },
                        description: { type: Type.STRING },
                    },
                    required: ["format", "description"],
                    propertyOrdering: ["format", "description"],
                },

                notifications: {
                    type: Type.OBJECT,
                    properties: {
                        channel: {
                            type: Type.STRING,
                            enum: ["slack", "gmail", "notion", "none"],
                        },
                        target: { type: Type.STRING, nullable: true },
                        onlyWhenResultsFound: { type: Type.BOOLEAN },
                    },
                    required: ["channel", "onlyWhenResultsFound"],
                    propertyOrdering: ["channel", "target", "onlyWhenResultsFound"],
                },

                requiresApproval: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.STRING,
                        enum: [
                            "serp_search",
                            "web_search",
                            "browserbase",
                            "gmail",
                            "slack",
                            "notion",
                            "github",
                        ],
                    },
                },
            },
            required: [
                "name",
                "description",
                "agentPrompt",
                "schedule",
                "maxSteps",
                "tools",
                "output",
                "notifications",
                "requiresApproval",
            ],
            propertyOrdering: [
                "name",
                "description",
                "agentPrompt",
                "schedule",
                "maxSteps",
                "tools",
                "output",
                "notifications",
                "requiresApproval",
            ],
        },
    },
    required: ["status", "clarificationQuestions"],
    propertyOrdering: ["status", "clarificationQuestions", "config"],
};