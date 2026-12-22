# @drennae-slova/ai

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/ai/README.ru.md)

**Text moderation through a language model.** Finds insults, threats and hate that contain no bad words. Works with any [AI SDK](https://ai-sdk.dev) model. Server only.

```bash
npm install @drennae-slova/ai ai zod
```

Needs AI SDK 7 and Node.js 22 or newer. Install the model provider separately.

---

## Contents

- [Quick start](#quick-start)
- [Modes](#modes)
- [Options](#options)
- [Threat model without a cloud](#threat-model-without-a-cloud)
- [Cache](#cache)
- [Handler for Next.js](#handler-for-nextjs)
- [What the provider receives](#what-the-provider-receives)
- [Limitations](#limitations)

---

## Quick start

```bash
npm install @ai-sdk/anthropic
```

```ts
import { anthropic } from '@ai-sdk/anthropic';

import { createModerator } from '@drennae-slova/ai';

const moderator = createModerator({
  ai: { model: anthropic('claude-haiku-5-5') },
});

const result = await moderator.check('Coach, you are a nobody');
```

Example of an answer:

```json
{
  "isProfane": true,
  "source": "ai",
  "matches": [],
  "category": "insult",
  "status": "done"
}
```

Keep the provider key on the server, for example in `ANTHROPIC_API_KEY`. Create the moderator once per application: the memory cache lives inside it.

A local model works through any server with an OpenAI-compatible API, for example Ollama with `@ai-sdk/openai-compatible`. The model must be able to answer in JSON by a schema. This setup has not been tested on a live server.

---

## Modes

| `mode`   | What it does                                               | On by default |
| -------- | ---------------------------------------------------------- | ------------- |
| `native` | Rules from `core` only                                     | without `ai`  |
| `hybrid` | Rules first. The model is called only if they find nothing | with `ai`     |
| `ai`     | The model checks every text, `matches` is always empty     | never         |

The model can only add a ban, it can't lift one. In `ai` mode swearing without an insult is not in the default categories: add your own, for example `profanity`, or use `hybrid`.

---

## Options

| Option     | What it does                                                            | Default                            |
| ---------- | ----------------------------------------------------------------------- | ---------------------------------- |
| `mode`     | See above                                                               | `hybrid`, or `native` without `ai` |
| `filter`   | Your filter from `createFilter`                                         | `ru`, `be`, `en`, swearing only    |
| `ai`       | Model settings, see below                                               | none                               |
| `onResult` | Called after every check with `{ result, durationMs, usage, isCached }` | none                               |

| `ai` field     | What it does                                                              | Default                             |
| -------------- | ------------------------------------------------------------------------- | ----------------------------------- |
| `model`        | AI SDK model or `drennaeModel`                                            | required                            |
| `categories`   | What to ban                                                               | `insult`, `threat`, `hate`          |
| `instructions` | Rules of your site, for example "criticism of a coach is fine"            | none                                |
| `timeoutMs`    | Limit for one text                                                        | `2000`                              |
| `onError`      | On failure: `allow`, `block` or `native` (decide by the rules)            | `native`                            |
| `maxLength`    | Size of one request in characters. A longer text is split, up to 10 parts | `2000`                              |
| `cache`        | Your cache or `false`                                                     | in memory, 1000 entries for an hour |
| `concurrency`  | Requests to the model at the same time                                    | `5`                                 |

On a timeout or a provider failure `status` is `error`. Watch it through `onResult`: a wrong key looks the same. There are no retries. Many texts at once: `moderator.checkMany(texts)`.

---

## Threat model without a cloud

`drennaeModel` looks for threats inside Node.js: no key and no separate server.

```bash
npm install @huggingface/transformers@3
```

```ts
import { createModerator, drennaeModel } from '@drennae-slova/ai';

import weights from './drennae-weights.json' with { type: 'json' };

const model = drennaeModel({ weights });

await model.load();

const moderator = createModerator({ ai: { model } });
```

| Option      | What it does                                                         | Default                               |
| ----------- | -------------------------------------------------------------------- | ------------------------------------- |
| `weights`   | Trained weights: `model`, `revision`, `threshold`, `bias`, `weights` | required                              |
| `threshold` | From 0 to 1. Lower means more threats and more false marks           | from `weights`                        |
| `cacheDir`  | Folder for the downloaded model                                      | folder of `@huggingface/transformers` |

- **The package has no ready weights**, you need to train your own.
- `load()` downloads about 135 MB. Call it at startup. The model takes about 550 MB of memory.
- It finds only the `threat` category and makes mistakes. Use it to mark a text for a human, not to block it.
- On Intel Macs only version 3 of `@huggingface/transformers` works.

---

## Cache

The memory cache belongs to one process. For several servers pass your own object with `get` and `set`. This example has not been tested on a live Redis:

```ts
const cache: ModerationCache = {
  get: async (key) => {
    const value = await redis.get(`moderation:${key}`);

    return value === null ? undefined : JSON.parse(value);
  },
  set: async (key, value) => {
    await redis.set(`moderation:${key}`, JSON.stringify(value), { EX: 3600 });
  },
};
```

The key is a SHA-256 of the text and settings, the text itself is not stored. If the cache is broken or slower than 250 ms, the check goes on without it. Memory cache settings: `createMemoryCache({ maxSize: 5000, ttlMs: 600_000 })`.

---

## Handler for Next.js

```ts
// app/api/moderate/route.ts
import { createModerationHandler } from '@drennae-slova/ai';

export const POST = createModerationHandler({
  moderator,
  authorize: async (request) => {
    const session = await getSession(request);

    return session !== null;
  },
});
```

`getSession` is yours. The handler works wherever `Request` and `Response` exist. `authorize` is required: without it anyone could spend your money on the model. Add a rate limit too, the package has none.

| Code  | When                                                   |
| ----- | ------------------------------------------------------ |
| `400` | The body is not JSON or has no `text`                  |
| `401` | `authorize` returned `false`                           |
| `405` | The method is not `POST`                               |
| `413` | The text is longer than `maxLength`, 10,000 by default |
| `415` | `Content-Type` is not `application/json`               |
| `500` | Internal error, no details are given                   |

---

## What the provider receives

- the whole text, personal data is not removed;
- your `categories` and `instructions`.

In `hybrid` mode the text is not sent if the rules have already found something. Check that your privacy policy allows sending texts to the provider.

---

## Limitations

- The model makes mistakes and may answer differently for the same text. Better send the text to a human than delete it.
- Commands inside the text should be ignored by the model. This lowers the risk of tricking it but doesn't remove it.
- A long text is checked in parts, and a phrase on the border may be missed.
- The model sees one text, not the conversation.

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
