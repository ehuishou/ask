import { Message, ApiConfig } from './types';

export async function* streamCompletion(messages: Message[], config: ApiConfig) {
  const url = `${config.baseUrl.replace(/\/$/, '')}/chat/completions`;
  
  const apiMessages = messages.map(msg => ({
    role: msg.role,
    content: msg.content
  }));

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey ? { 'Authorization': `Bearer ${config.apiKey}` } : {})
    },
    body: JSON.stringify({
      model: config.model || 'gpt-4o',
      messages: apiMessages,
      stream: true,
      max_tokens: 4096
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || response.statusText || '连接彼岸失败 (Abyssal Connection Failed)');
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder('utf-8');
  if (!reader) throw new Error('No stream readable');

  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    
    let boundary = buffer.indexOf('\n');
    while (boundary !== -1) {
      const line = buffer.slice(0, boundary).trim();
      buffer = buffer.slice(boundary + 1);
      
      if (line === 'data: [DONE]') return;
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.substring(6));
          const content = data.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch (e) {
          // ignore parse errors for incomplete chunks
        }
      }
      boundary = buffer.indexOf('\n');
    }
  }
}
