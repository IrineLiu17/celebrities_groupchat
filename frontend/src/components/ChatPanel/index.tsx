import { useEffect, useRef, useState } from 'react';
import { Agent, ChatMessage } from '../../types';
import './ChatPanel.css';

interface ChatPanelProps {
  agents: Agent[];
  messages: ChatMessage[];
  isLoading: boolean;
  isSummarizing: boolean;
  canSummarize: boolean;
  facilitatorId: string | null;
  onSend: (text: string) => void;
  onSummarize: () => void;
  onLeave: () => void;
}

export default function ChatPanel({
  agents,
  messages,
  isLoading,
  isSummarizing,
  canSummarize,
  facilitatorId,
  onSend,
  onSummarize,
  onLeave,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const agentMap = Object.fromEntries(agents.map(a => [a.id, a]));
  const isBusy = isLoading || isSummarizing;
  const facilitator = facilitatorId ? agentMap[facilitatorId] : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend() {
    const text = input.trim();
    if (!text || isBusy) return;
    onSend(text);
    setInput('');
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="chat-panel">
      <div className="chat-panel__header">
        <div className="chat-panel__members">
          {agents.map(a => (
            <div key={a.id} className="chat-panel__member-dot" style={{ background: a.color }} title={a.name} />
          ))}
        </div>
        <span className="chat-panel__title">群聊进行中</span>
        {facilitator && (
          <span className="chat-panel__facilitator">
            推动：{facilitator.name}
          </span>
        )}
        <button className="chat-panel__leave" onClick={onLeave}>← 退出</button>
      </div>

      <div className="chat-panel__messages">
        {messages.length === 0 && (
          <div className="chat-panel__empty">
            <p>发送第一条消息，开始群聊吧！</p>
          </div>
        )}
        {messages.map(msg => {
          if (msg.role === 'summary') {
            return (
              <div key={msg.id} className="chat-msg chat-msg--summary">
                <div className="chat-msg__summary-label">群聊结论</div>
                <div className="chat-msg__bubble chat-msg__bubble--summary">
                  {msg.content}
                </div>
              </div>
            );
          }

          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="chat-msg chat-msg--user">
                <div className="chat-msg__bubble chat-msg__bubble--user">
                  {msg.content}
                </div>
                <div className="chat-msg__name">你</div>
              </div>
            );
          }
          const agent = msg.agentId ? agentMap[msg.agentId] : null;
          return (
            <div key={msg.id} className="chat-msg chat-msg--agent">
              <div
                className="chat-msg__avatar-dot"
                style={{ background: agent?.color ?? '#888' }}
              />
              <div className="chat-msg__body">
                <div className="chat-msg__name" style={{ color: agent?.color ?? '#888' }}>
                  {agent?.name ?? msg.agentName} · {agent?.title}
                </div>
                <div
                  className="chat-msg__bubble chat-msg__bubble--agent"
                  style={{ borderLeftColor: agent?.color ?? '#888' }}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        {(isLoading || isSummarizing) && (
          <div className="chat-msg chat-msg--agent">
            <div className="chat-msg__avatar-dot" style={{ background: '#888' }} />
            <div className="chat-msg__body">
              {isSummarizing && (
                <div className="chat-msg__name">主持人正在总结本轮</div>
              )}
              <div className="chat-msg__bubble chat-msg__bubble--agent typing-indicator">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-panel__input-row">
        {canSummarize && (
          <button
            className="chat-panel__summarize"
            onClick={onSummarize}
            disabled={isBusy}
          >
            聊得差不多了，总结本轮
          </button>
        )}
        <textarea
          className="chat-panel__input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="输入消息… (Enter 发送)"
          rows={2}
          disabled={isBusy}
        />
        <button
          className="chat-panel__send"
          onClick={handleSend}
          disabled={!input.trim() || isBusy}
        >
          发送
        </button>
      </div>
    </div>
  );
}
