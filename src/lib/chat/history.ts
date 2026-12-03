export interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export function limitChatHistory(
  messages: readonly ChatHistoryMessage[],
  maxMessages = 12,
  maxCharacters = 24_000
): ChatHistoryMessage[] {
  const selected: ChatHistoryMessage[] = [];
  let characters = 0;
  for (let i = messages.length - 1; i >= 0 && selected.length < maxMessages; i -= 1) {
    const message = messages[i];
    const remaining = maxCharacters - characters;
    if (remaining <= 0) break;
    const content = message.content.length <= remaining ? message.content : message.content.slice(-remaining);
    selected.push({ ...message, content });
    characters += content.length;
  }
  return selected.reverse();
}
