export type ChatTurn = {
  role: 'user' | 'assistant';
  content: string;
};

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 60000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function askLLM(
  system: string,
  messages: ChatTurn[]
): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    console.error('Gemini API key is not configured.');
    return null;
  }

  const model = process.env.LLM_MODEL || 'gemini-3.8-flash';

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: system }],
    },
    contents: messages.map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }],
    })),
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 900,
    },
  });

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key,
          },
          body: requestBody,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }
      );

      if (!res.ok) {
        const errorText = await res.text().catch(() => '');

        console.error(
          `Gemini API error (attempt ${attempt}/${MAX_ATTEMPTS}):`,
          res.status,
          errorText.slice(0, 500)
        );

        const retryable = [429, 500, 502, 503, 504].includes(res.status);

        if (!retryable || attempt === MAX_ATTEMPTS) {
          return null;
        }
      } else {
        const data: any = await res.json();
        console.log('Gemini finish reason:', data.candidates?.[0]?.finishReason);

        const answer = (data.candidates?.[0]?.content?.parts || [])
          .map((part: any) => part.text || '')
          .join('')
          .trim();

        if (answer) {
          return answer;
        }

        console.error('Gemini returned no text in its response.');

        if (attempt === MAX_ATTEMPTS) {
          return null;
        }
      }
    } catch (error) {
      console.error(
        `Gemini request failed (attempt ${attempt}/${MAX_ATTEMPTS}):`,
        error
      );

      if (attempt === MAX_ATTEMPTS) {
        return null;
      }
    }

    const delayMs = 1500 * 2 ** (attempt - 1);
    await wait(delayMs);
  }

  return null;
}