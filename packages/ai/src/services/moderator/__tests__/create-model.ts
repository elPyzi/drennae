import { MockLanguageModelV4 } from 'ai/test';

type Answer = {
  isProfane: boolean;
  category: string | null;
};

type Call = {
  text: string;
  signal: AbortSignal | undefined;
};

type Reply = (call: Call) => unknown;

export const CLEAN: Answer = { isProfane: false, category: null };
export const INSULT: Answer = { isProfane: true, category: 'insult' };

const getText = (prompt: MockLanguageModelV4['doGenerateCalls'][0]['prompt']) =>
  prompt
    .filter((message) => message.role === 'user')
    .flatMap((message) => message.content)
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('');

export const createModel = (reply: Reply, modelId = 'mock-model') => {
  const texts: string[] = [];
  const state = { active: 0, maxActive: 0, aborted: 0 };

  const model = new MockLanguageModelV4({
    modelId,
    doGenerate: async ({ prompt, abortSignal }) => {
      const { text } = JSON.parse(getText(prompt));

      texts.push(text);
      state.active += 1;
      state.maxActive = Math.max(state.maxActive, state.active);
      abortSignal?.addEventListener('abort', () => {
        state.aborted += 1;
      });

      try {
        const answer = await reply({ text, signal: abortSignal });

        return {
          content: [
            {
              type: 'text',
              text:
                typeof answer === 'string' ? answer : JSON.stringify(answer),
            },
          ],
          finishReason: { unified: 'stop', raw: undefined },
          usage: {
            inputTokens: {
              total: 10,
              noCache: 10,
              cacheRead: undefined,
              cacheWrite: undefined,
            },
            outputTokens: { total: 5, text: 5, reasoning: undefined },
          },
          warnings: [],
        };
      } finally {
        state.active -= 1;
      }
    },
  });

  return { model, texts, state };
};
