import { ChatMessage } from '../types';

export async function callAgent(
  agentId: string,
  systemPrompt: string,
  messages: ChatMessage[],
  groupContext: string
): Promise<string> {
  const body = {
    agentId,
    systemPrompt,
    messages: messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content:
        m.role === 'agent'
          ? `[${m.agentName}]: ${m.content}`
          : m.role === 'summary'
            ? `[群聊结论]: ${m.content}`
            : m.content,
    })),
    groupContext,
  };

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  return data.text as string;
}
