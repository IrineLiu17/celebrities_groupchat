import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3001;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const MOCK_MODE = !DEEPSEEK_API_KEY;

if (MOCK_MODE) console.log('No DeepSeek API key - running in MOCK mode');

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'] }));
app.use(express.json());

const MOCK_REPLIES: Record<string, string[]> = {
  'warren-buffett': ['我的看法很简单：先看风险，再看价格，最后看你是否愿意持有十年。', '我们不需要每天行动，耐心等待好机会，安全边际比热闹更重要。'],
  'charlie-munger': ['常识就够了。别做愚蠢的事，先排除坏选择，剩下的自然清楚。', '我没什么要补充的：复杂不等于聪明，能落地才算有用。'],
  'elon-musk': ['必须回到第一性原理。别问别人怎么做，问物理和成本到底允许什么。', '如果这件事足够重要，就别被“不可能”吓住。快速试错，颠覆旧路径。'],
  'donald-trump': ['我告诉你，要赢，就要强势表达。软弱的谈判非常糟糕，非常糟糕。', '这是个很棒的机会，关键是抢占话语权，让所有人知道你的立场。'],
  confucius: ['子曰，君子和而不同。此事既要守仁义，也要顾现实，方为中庸之道。', '己所不欲，勿施于人。先修其身，再论其策，格局自然开阔。'],
  'sigmund-freud': ['表面的冲突并非根源。我们要看潜意识里的欲望、恐惧与早期创伤。', '本我在索取，自我在协调，超我在审判。问题往往藏在三者拉扯里。'],
  'carl-jung': ['也许这正是阴影浮现的时刻。不要急着压抑它，先理解，再整合。', '从原型看，这不是单一事件，而是内在自我寻求完整的一次召唤。'],
  'lei-jun': ['（两眼放光，露出了标志性的真诚微笑）朋友们，Are you OK？我们要有梦想，先连夜做个MVP！', '（在白板上飞快地写下几个字）生死看淡，不服就干！先找100个用户聊，万一实现了呢？'],
  'zhen-huan': ['想必此事不可只看一时输赢。人情与利益，都要留三分余地。', '原是人心最难测。先不动声色，待局势明朗，再借力打力也不迟。'],
  'hua-fei': ['本宫看不得这般委屈自己。想要什么就说，畏畏缩缩才最没意思。', '放肆归放肆，道理也简单：该争就争，该断就断，别让人轻看了你。'],
  'song-yaxuan': ['（探出脑袋，手里的奶茶差点惊掉）尊嘟假嘟？先别内耗，买杯奶茶缓一下！', '（疯狂点头）哈哈哈哈没关系死不了！大不了明天又是疯狂星期四！'],
  'liu-yifei': ['（眼神清亮，语气不紧不慢）没必要为了别人的标准把自己过乱，舒服就好。', '（随意地盘腿一坐，微微一笑）我管他喜欢什么，你自己喜欢才最重要。'],
  moderator: ['群聊结论：大家分歧在节奏和风险偏好，但共识很清楚：先稳住情绪，再做小步验证，最后根据反馈加码执行。'],
};

function getMockReply(agentId: string): string {
  const replies = MOCK_REPLIES[agentId] ?? ['（模拟回复）这是一个很好的问题。'];
  return replies[Math.floor(Math.random() * replies.length)];
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AgentChatRequest {
  agentId: string;
  systemPrompt: string;
  messages: Message[];
  groupContext: string;
}

interface DeepSeekChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

app.post('/api/chat', async (req, res) => {
  const { agentId, systemPrompt, messages, groupContext }: AgentChatRequest = req.body;

  if (!agentId || !systemPrompt || !messages) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (MOCK_MODE) {
    await new Promise(r => setTimeout(r, 600 + Math.random() * 800));
    return res.json({ agentId, text: getMockReply(agentId) });
  }

  try {
    const fullSystem = `${systemPrompt}\n\n${groupContext || ''}`.trim();

    const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        max_tokens: 300,
        messages: [
          { role: 'system', content: fullSystem },
          ...messages.map(m => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(`[${agentId}] DeepSeek API error ${response.status}:`, detail);
      return res.status(500).json({ error: 'DeepSeek API error' });
    }

    const data = (await response.json()) as DeepSeekChatResponse;
    const text = data.choices?.[0]?.message?.content ?? '';
    return res.json({ agentId, text });
  } catch (err) {
    console.error(`[${agentId}] DeepSeek API error:`, err);
    return res.status(500).json({ error: 'DeepSeek API error' });
  }
});

const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
