import { Agent, ChatMessage } from '../../types';
import PixelAvatar from '../PixelAvatar';
import SpeechBubble from '../SpeechBubble';
import './RoundTable.css';

interface RoundTableProps {
  agents: Agent[];
  messages: ChatMessage[];
  speakingAgentId: string | null;
  lastMessagePerAgent: Record<string, string>;
}

// Position agents on a wide, staggered tabletop arc, user always at bottom.
function getAgentPosition(index: number, total: number, radiusX: number, radiusY: number) {
  const startAngle = 205;
  const endAngle = 335;
  const range = endAngle - startAngle;
  const step = total <= 1 ? 0 : range / (total - 1);
  const angleDeg = startAngle + index * step;
  const angleRad = (angleDeg * Math.PI) / 180;
  const laneOffset = (index % 2 === 0 ? 1 : -1) * 22;

  return {
    x: radiusX * Math.cos(angleRad),
    y: radiusY * Math.sin(angleRad) + laneOffset,
    angleDeg,
  };
}

function getBubbleSide(angleDeg: number): 'left' | 'right' | 'top' {
  if (angleDeg > 270) return 'left';
  if (angleDeg < 270) return 'right';
  return 'top';
}

export default function RoundTable({ agents, messages: _messages, speakingAgentId, lastMessagePerAgent }: RoundTableProps) {
  const tableRadius = 150;
  const agentOrbitRadiusX = 245;
  const agentOrbitRadiusY = 145;
  const centerX = 280;
  const centerY = 300;

  return (
    <div className="round-table-scene">
      {/* Pixel-style background room */}
      <div className="room-bg">
        <div className="room-floor" />
        <div className="room-wall" />
        <div className="pixel-lamp" />
        <div className="pixel-window" />
      </div>

      {/* SVG for table + chairs */}
      <svg
        className="table-svg"
        viewBox={`0 0 ${centerX * 2} ${centerY * 2 + 40}`}
        width="100%"
        height="100%"
      >
        {/* Table shadow */}
        <ellipse cx={centerX} cy={centerY + 16} rx={tableRadius + 10} ry={22} fill="rgba(0,0,0,0.18)" />
        {/* Table top */}
        <ellipse cx={centerX} cy={centerY} rx={tableRadius} ry={tableRadius * 0.38} fill="#8B5E3C" />
        <ellipse cx={centerX} cy={centerY} rx={tableRadius - 8} ry={(tableRadius - 8) * 0.38} fill="#A0724A" />
        {/* Table grain lines */}
        {[-30, 0, 30].map((offset, i) => (
          <ellipse
            key={i}
            cx={centerX}
            cy={centerY + offset * 0.12}
            rx={tableRadius - 20 - i * 15}
            ry={(tableRadius - 20 - i * 15) * 0.38}
            fill="none"
            stroke="#7A4E2D"
            strokeWidth="1"
            opacity="0.4"
          />
        ))}
        {/* Table leg */}
        <rect x={centerX - 10} y={centerY + 14} width={20} height={30} fill="#7A4E2D" rx={4} />
        <rect x={centerX - 20} y={centerY + 40} width={40} height={6} fill="#6B3F22" rx={3} />
        {/* Center piece: pixel art flower/candle */}
        <rect x={centerX - 3} y={centerY - 12} width={6} height={10} fill="#E8CDA0" rx={1} />
        <ellipse cx={centerX} cy={centerY - 13} rx={4} ry={3} fill="#FFD700" />
        <ellipse cx={centerX - 6} cy={centerY - 8} rx={5} ry={3} fill="#E74C8B" />
        <ellipse cx={centerX + 6} cy={centerY - 8} rx={5} ry={3} fill="#2ECC71" />
      </svg>

      {/* Agent seats */}
      {agents.map((agent, i) => {
        const pos = getAgentPosition(i, agents.length, agentOrbitRadiusX, agentOrbitRadiusY);
        const isSpeaking = speakingAgentId === agent.id;
        const lastMsg = lastMessagePerAgent[agent.id] ?? '';
        const side = getBubbleSide(pos.angleDeg);

        return (
          <div
            key={agent.id}
            className={`agent-seat ${isSpeaking ? 'agent-seat--speaking' : ''}`}
            style={{
              left: `calc(50% + ${pos.x}px)`,
              top: `calc(50% + ${pos.y + 66}px)`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Chair behind agent */}
            <div className="pixel-chair" style={{ borderColor: agent.color }} />

            {/* Speech bubble */}
            {lastMsg && (
              <SpeechBubble
                text={lastMsg}
                color={agent.color}
                side={side}
                visible={isSpeaking}
              />
            )}

            {/* Avatar */}
            <PixelAvatar
              config={agent.avatarConfig}
              imageSrc={agent.avatarImage}
              size={108}
              isActive={isSpeaking}
              isSpeaking={isSpeaking}
            />

            {/* Name tag */}
            <div className="agent-nametag" style={{ background: agent.color }}>
              <span className="agent-nametag__name">{agent.name}</span>
              <span className="agent-nametag__title">{agent.title}</span>
            </div>
          </div>
        );
      })}

      {/* User seat at bottom */}
      <div
        className="agent-seat user-seat"
        style={{
          left: '50%',
          top: 'calc(50% + 165px)',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div className="pixel-chair pixel-chair--user" />
        <div className="user-avatar">
          <span>YOU</span>
        </div>
        <div className="agent-nametag" style={{ background: '#555' }}>
          <span className="agent-nametag__name">你</span>
        </div>
      </div>
    </div>
  );
}
