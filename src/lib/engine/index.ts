// ============================================================
// X15 — Engine Barrel Export
// ============================================================

export { processMessage, generateFollowupMessage, handleFollowupSchedule } from './conversation-engine';
export type { ConversationMessage, EngineInput, EngineOutput } from './conversation-engine';
export { splitAssistantResponse, cleanGptResponse, calculateTypingDelay } from './chunker';
export { parseStructuredResponse, STRUCTURED_OUTPUT_INSTRUCTIONS } from './structured-output';
export type { StructuredAgentResponse, ConversationIntent, OrderPatch, OrderPatchItem } from './structured-output';
export { createEmptyOrder, applyOrderPatch, calculateSubtotal, getMissingFields, orderStateToContext } from './order-engine';
export type { OrderState } from './order-engine';
export { scheduleFollowup, cancelPendingFollowups, getDueFollowups, markFollowupSent, pickFollowupMessage } from './followup';
