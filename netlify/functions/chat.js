const MOCK_REPLIES = {
  'warren-buffett': ['（喝了一口可乐）先看护城河。这个选择十年后还值得持有吗？'],
  'charlie-munger': ['（冷哼）反过来想。你若想失败，现在正在做什么蠢事？'],
  'elon-musk': ['（狂热抬头）第一性原理：这事最小可验证动作是什么？'],
  'donald-trump': ['（自信耸肩）听着，你要赢。下一步能立刻展示什么？'],
  confucius: ['（微微颔首）君子务本。你眼下最该修的是哪一处？'],
  'sigmund-freud': ['（吐出青烟）你焦虑的表面下，真正害怕失去什么？'],
  'carl-jung': ['（眼神温和）这是阴影在敲门。你不敢承认什么？'],
  'lei-jun': ['（真诚微笑）Are you OK？先做MVP，你今晚能完成哪一步？'],
  'zhen-huan': ['（茶盖轻拨）先别急着争。谁的利益，才是此局关键？'],
  'hua-fei': ['（翻了个白眼）别矫情。你到底想不想把主动权拿回来？'],
  'song-yaxuan': ['（奶茶差点惊掉）尊嘟假嘟？先说说最卡你的点！'],
  'liu-yifei': ['（语气不紧不慢）没必要内耗。你自己真正舒服的选择是？'],
  moderator: ['群聊结论：先确认真实卡点，再做一个小验证；别急着定终局。'],
};

function getMockReply(agentId) {
  const replies = MOCK_REPLIES[agentId] || ['这是个好问题。你最想先解决哪一部分？'];
  return replies[Math.floor(Math.random() * replies.length)];
}

exports.handler = async event => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  const body = JSON.parse(event.body || '{}');
  const { agentId, systemPrompt, messages, groupContext } = body;

  if (!agentId || !systemPrompt || !messages) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing required fields' }),
    };
  }

  if (!apiKey) {
    return {
      statusCode: 200,
      body: JSON.stringify({ agentId, text: getMockReply(agentId) }),
    };
  }

  try {
    const fullSystem = `${systemPrompt}\n\n${groupContext || ''}`.trim();
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        messages: [
          { role: 'system', content: fullSystem },
          ...messages.map(message => ({
            role: message.role,
            content: message.content,
          })),
        ],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(`DeepSeek API error ${response.status}:`, detail);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'DeepSeek API error' }),
      };
    }

    const data = await response.json();
    return {
      statusCode: 200,
      body: JSON.stringify({
        agentId,
        text: data.choices?.[0]?.message?.content || '',
      }),
    };
  } catch (error) {
    console.error('DeepSeek API error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'DeepSeek API error' }),
    };
  }
};
