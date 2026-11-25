import {
  AIError,
  AIErrorCode,
  InferenceMode,
  getGenerativeModel,
  type ChatSession,
  type FunctionResponsePart,
} from "firebase/ai";

import type { ClockFormat } from "@/constants/preference";
import { ai } from "@/shared/lib/firebase";

import {
  AGENDA_LIMITS,
  AI_MODEL,
  AssistantErrorKind,
  HTTP_STATUS,
  type AssistantTool,
} from "../constants";
import type { AssistantData } from "../types";
import { systemPrompt } from "./prompt";
import { TOOL_DECLARATIONS, runTool } from "./tools";

export function startChat(now: Date, clock: ClockFormat) {
  const model = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    inCloudParams: {
      model: AI_MODEL.CHAT,
      systemInstruction: systemPrompt(now, clock),
      tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      generationConfig: { temperature: AI_MODEL.TEMPERATURE },
    },
  });
  return model.startChat();
}

async function answerCall(
  call: { id?: string; name: string; args: object },
  data: AssistantData,
): Promise<{ tool: AssistantTool | null; part: FunctionResponsePart }> {
  const { tool, result } = await runTool(call.name, call.args, data).catch(() => ({
    tool: null,
    result: { error: "The data could not be loaded." },
  }));
  return {
    tool,
    part: {
      type: "functionResponse",
      functionResponse: { id: call.id, name: call.name, response: result },
    },
  };
}

export async function ask(
  chat: ChatSession,
  text: string,
  notes: string[],
  data: AssistantData,
  signal: AbortSignal,
) {
  const steps: AssistantTool[] = [];
  let result = await chat.sendMessage([...notes, text], { signal });

  for (let step = 0; step < AGENDA_LIMITS.MAX_STEPS; step++) {
    const calls = result.response.functionCalls();
    if (!calls?.length) break;
    const answers = await Promise.all(calls.map((call) => answerCall(call, data)));
    for (const { tool } of answers) if (tool && !steps.includes(tool)) steps.push(tool);
    result = await chat.sendMessage(
      answers.map(({ part }) => part),
      { signal },
    );
  }

  return { text: result.response.text().trim(), steps };
}

const BUSY_STATUSES = new Set<number>([
  HTTP_STATUS.TOO_MANY_REQUESTS,
  HTTP_STATUS.SERVER_ERROR,
  HTTP_STATUS.UNAVAILABLE,
]);

const statusOf = (error: AIError) => error.customErrorData?.status;

export function errorKind(error: unknown) {
  if (!navigator.onLine) return AssistantErrorKind.OFFLINE;
  if (!(error instanceof AIError)) return AssistantErrorKind.FAILED;
  if (error.code === AIErrorCode.API_NOT_ENABLED) return AssistantErrorKind.UNAVAILABLE;
  const status = statusOf(error);
  if (status === HTTP_STATUS.UNAUTHORIZED || status === HTTP_STATUS.FORBIDDEN) {
    return AssistantErrorKind.UNAVAILABLE;
  }
  if (BUSY_STATUSES.has(status ?? 0)) return AssistantErrorKind.BUSY;
  return AssistantErrorKind.FAILED;
}
