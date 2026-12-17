export type ChatTurn = {
  role: 'user' | 'assistant';
  content: string;
};

const REQUEST_TIMEOUT_MS = 12000;

async function callGemini(
  model: string,
  key: string,
  system: string,
  messages: ChatTurn[]
): Promise<string | null> {
  const body = JSON.stringify({
    systemInstruction: {
      parts: [{ text: system }],
    },
    contents: messages.map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }],
    })),
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  });

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');

      console.error(
        `Gemini ${model} failed: HTTP ${response.status}`,
        errorText.slice(0, 250)
      );

      return null;
    }

    const data: any = await response.json();

    const answer = (data.candidates?.[0]?.content?.parts || [])
      .map((part: any) => part.text || '')
      .join('')
      .trim();

    if (answer) {
      console.log(`Gemini response received from ${model}`);
      return answer;
    }

    console.error(`Gemini ${model} returned no text.`);
    return null;
  } catch (error) {
    console.error(`Gemini ${model} request failed:`, error);
    return null;
  }
}

export async function askLLM(
  system: string,
  messages: ChatTurn[]
): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    console.error('GEMINI_API_KEY is missing.');
    return null;
  }

  const primary = process.env.LLM_MODEL || 'gemini-3.5-flash';

  const models = [
    primary,
    'gemini-3.5-flash-lite',
  ].filter((model, index, array) => array.indexOf(model) === index);

  for (const model of models) {
    const answer = await callGemini(model, key, system, messages);

    if (answer) {
      return answer;
    }
  }

  console.error('All Gemini models failed. Using knowledge-base fallback.');
  return null;
}


