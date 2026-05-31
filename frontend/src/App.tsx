import { useCallback, useState } from 'react';
import { Agent, AppPhase, ChatMessage } from './types';
import { ALL_AGENTS } from './data/agents';
import AgentSelector from './components/AgentSelector';
import RoundTable from './components/RoundTable';
import ChatPanel from './components/ChatPanel';
import { callAgent } from './services/api';
import { playSound } from './services/soundEffects';
import './App.css';

const DISCUSSION_ROUNDS = 2;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const FACILITATOR_PRIORITY = [
  'song-yaxuan',
  'liu-yifei',
  'confucius',
  'lei-jun',
  'carl-jung',
  'warren-buffett',
  'zhen-huan',
  'sigmund-freud',
  'charlie-munger',
  'elon-musk',
  'donald-trump',
  'hua-fei',
];

function shuffleAgents(agents: Agent[]) {
  return [...agents].sort(() => Math.random() - 0.5);
}

function orderAgentsForRound(agents: Agent[], facilitator: Agent | null) {
  const shuffled = shuffleAgents(agents);
  if (!facilitator) return shuffled;

  return [
    ...shuffled.filter(agent => agent.id !== facilitator.id),
    facilitator,
  ];
}

function pickFacilitator(agents: Agent[]) {
  return [...agents].sort((a, b) => (
    FACILITATOR_PRIORITY.indexOf(a.id) - FACILITATOR_PRIORITY.indexOf(b.id)
  ))[0] ?? null;
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('selection');
  const [activeAgents, setActiveAgents] = useState<Agent[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [canSummarize, setCanSummarize] = useState(false);
  const [speakingAgentId, setSpeakingAgentId] = useState<string | null>(null);
  const [lastMessagePerAgent, setLastMessagePerAgent] = useState<Record<string, string>>({});
  const [facilitatorId, setFacilitatorId] = useState<string | null>(null);

  function startChat(selected: Agent[]) {
    setActiveAgents(selected);
    setMessages([]);
    setLastMessagePerAgent({});
    setFacilitatorId(pickFacilitator(selected)?.id ?? null);
    setCanSummarize(false);
    setPhase('chat');
  }

  function leaveChat() {
    setPhase('selection');
    setSpeakingAgentId(null);
    setFacilitatorId(null);
    setCanSummarize(false);
  }

  const handleSend = useCallback(async (text: string) => {
    if (isLoading || !activeAgents.length) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    playSound('send');
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setCanSummarize(false);

    let conversation: ChatMessage[] = [...messages, userMsg];

    const participants = activeAgents.map(a => `${a.name}（${a.title}）`).join('、');
    const facilitator = activeAgents.find(agent => agent.id === facilitatorId) ?? pickFacilitator(activeAgents);
    const facilitatorName = facilitator?.name ?? '主持人';
    const baseGroupContext = `你现在在一个多轮圆桌群聊中，参与者有：${participants}以及用户。
群聊目标：不是各说各话，而是围绕用户问题展开真实讨论。你必须看见并回应前面人的观点，可以赞同、补充、反驳、吐槽或调停，但不要重复。
核心第一法则：用户至上。群聊唯一存在意义是解决用户提出的困惑，禁止内部自嗨。任何互怼、接梗、学术争论，都必须服务于对用户问题的多角度拆解。
交互占比要求：你的每一轮发言至少一半内容必须直接指向用户，可以向用户提问、帮用户梳理现状，或用你的人格特质给用户下解药。严禁连续多轮只回应其他Agent而不提用户。
引导目标：全局目标是引导用户继续发言、补充关键信息，并帮助用户洞察问题本质。优先用提问、反问、澄清选择、点破矛盾的方式和用户互动，而不是单向讲道理。
群聊推动者：本轮由${facilitatorName}负责主要引导用户、追问关键信息、Cue其他角色表达意见。其他角色不要都抢着提问，优先给观点、补充或反驳；若要提问，只能问一个极短的必要问题。
专家听证会模式：用户是总裁/案主，你们是智囊团。你可以反驳其他智囊，但最终目的必须是向用户献策，或帮用户看清其他智囊观点的局限。
表达要求：保持你的人设和说话风格，像正常群聊一样短句交流，不要长篇演讲；每次发言控制在35字以内。`;

    for (let round = 1; round <= DISCUSSION_ROUNDS; round++) {
      const respondingAgents = orderAgentsForRound(activeAgents, facilitator);

      for (const agent of respondingAgents) {
        setSpeakingAgentId(agent.id);
        try {
          const roundContext = `${baseGroupContext}
你的本轮职责：${agent.id === facilitator?.id
            ? '你是群聊推动者，并且总是本轮最后发言。请先收束前面观点，再向用户抛出一个关键追问；必要时点名Cue一位角色下一轮给意见。'
            : `你不是推动者，${facilitatorName}会负责追问。请少提问，多给用户一个明确观点或回应。`}
当前是第${round}轮。${
            round === 1
              ? '请先给出你的核心立场，并明确告诉用户该如何理解当前问题。'
              : '请直接回应、反驳或整合前面至少一位发言者的观点，但必须把落点放回用户身上，推动讨论走向结论。'
          }`;
          const reply = await callAgent(agent.id, agent.systemPrompt, conversation, roundContext);

          const agentMsg: ChatMessage = {
            id: `a-${agent.id}-${round}-${Date.now()}`,
            role: 'agent',
            agentId: agent.id,
            agentName: agent.name,
            content: reply,
            timestamp: Date.now(),
          };

          conversation = [...conversation, agentMsg];
          setMessages(prev => [...prev, agentMsg]);
          setLastMessagePerAgent(prev => ({ ...prev, [agent.id]: reply }));
          playSound('agent');

          await wait(2600);
        } catch (err) {
          console.error(`Agent ${agent.name} failed:`, err);
        }
        setSpeakingAgentId(null);
        await wait(600);
      }
    }

    setIsLoading(false);
    setCanSummarize(true);
  }, [isLoading, activeAgents, messages]);

  const handleSummarize = useCallback(async () => {
    if (isLoading || isSummarizing || !canSummarize || !messages.length) return;

    setIsSummarizing(true);
    setCanSummarize(false);

    const participants = activeAgents.map(a => `${a.name}（${a.title}）`).join('、');
    const summaryPrompt = `你是这场圆桌群聊的主持人。你不扮演任何单一嘉宾，只负责从所有发言中提炼最终结论。
要求：用中文输出一个以用户为中心的清晰结论，先点出智囊团主要分歧，再给出对用户最有用的最终建议和可执行步骤。控制在120字以内，不要空泛。`;
    const summaryContext = `参与者有：${participants}以及用户。
现在用户点击了“聊得差不多了，总结本轮”。请基于本轮所有发言给出“群聊结论”，必须整合争论，而不是再新增一个角色观点。总结后本轮会话结束。`;

    try {
      const summary = await callAgent('moderator', summaryPrompt, messages, summaryContext);
      const summaryMsg: ChatMessage = {
        id: `s-${Date.now()}`,
        role: 'summary',
        agentName: '群聊结论',
        content: summary,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, summaryMsg]);
      playSound('summary');
    } catch (err) {
      console.error('Summary failed:', err);
      setCanSummarize(true);
    } finally {
      setIsSummarizing(false);
    }
  }, [activeAgents, canSummarize, isLoading, isSummarizing, messages]);

  if (phase === 'selection') {
    return <AgentSelector agents={ALL_AGENTS} onStart={startChat} />;
  }

  return (
    <div className="chat-layout">
      <div className="chat-layout__scene">
        <RoundTable
          agents={activeAgents}
          messages={messages}
          speakingAgentId={speakingAgentId}
          lastMessagePerAgent={lastMessagePerAgent}
        />
      </div>
      <div className="chat-layout__panel">
        <ChatPanel
          agents={activeAgents}
          messages={messages}
          isLoading={isLoading}
          isSummarizing={isSummarizing}
          canSummarize={canSummarize}
          facilitatorId={facilitatorId}
          onSend={handleSend}
          onSummarize={handleSummarize}
          onLeave={leaveChat}
        />
      </div>
    </div>
  );
}
