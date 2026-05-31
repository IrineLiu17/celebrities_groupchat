import { useState } from 'react';
import { Agent } from '../../types';
import PixelAvatar from '../PixelAvatar';
import './AgentSelector.css';

interface AgentSelectorProps {
  agents: Agent[];
  onStart: (selected: Agent[]) => void;
}

const MIN = 2;
const MAX = 5;

export default function AgentSelector({ agents, onStart }: AgentSelectorProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < MAX) {
        next.add(id);
      }
      return next;
    });
  }

  function randomPick() {
    const shuffled = [...agents].sort(() => Math.random() - 0.5);
    const count = Math.floor(Math.random() * (MAX - MIN + 1)) + MIN;
    setSelected(new Set(shuffled.slice(0, count).map(a => a.id)));
  }

  const selectedAgents = agents.filter(a => selected.has(a.id));

  return (
    <div className="selector-screen">
      <div className="selector-header">
        <h1 className="selector-title">戏精智囊团</h1>
        <p className="selector-subtitle">选择你的 AI 伙伴开始对话</p>
        <p className="selector-hint">选 {MIN}–{MAX} 位 · 已选 {selected.size} 位</p>
      </div>

      <div className="agent-grid">
        {agents.map(agent => {
          const isSelected = selected.has(agent.id);
          const isDisabled = !isSelected && selected.size >= MAX;
          return (
            <button
              key={agent.id}
              className={`agent-card ${isSelected ? 'agent-card--selected' : ''} ${isDisabled ? 'agent-card--disabled' : ''}`}
              style={{ '--agent-color': agent.color } as React.CSSProperties}
              onClick={() => !isDisabled && toggle(agent.id)}
            >
              <div className="agent-card__avatar">
                <PixelAvatar
                  config={agent.avatarConfig}
                  imageSrc={agent.avatarImage}
                  size={64}
                  isActive={isSelected}
                />
                {isSelected && (
                  <div className="agent-card__check">✓</div>
                )}
              </div>
              <div className="agent-card__info">
                <div className="agent-card__name">{agent.name}</div>
                <div className="agent-card__title" style={{ color: agent.color }}>{agent.title}</div>
                <div className="agent-card__style">{agent.speakingStyle}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="selector-actions">
        <button className="btn-random" onClick={randomPick}>
          🎲 随机选取
        </button>
        <button
          className="btn-start"
          disabled={selected.size < MIN}
          onClick={() => onStart(selectedAgents)}
        >
          开始群聊 →
        </button>
      </div>
    </div>
  );
}
