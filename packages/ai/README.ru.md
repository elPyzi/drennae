# @drennae-slova/ai

[English](https://github.com/elPyzi/drennae/blob/main/packages/ai/README.md) · Русский

Проверка текста через модель. Находит оскорбления, угрозы и травлю, в которых нет мата. Работает только на сервере.

```bash
npm install @drennae-slova/ai ai zod
```

Нужны AI SDK 7 и Node.js 22 или новее. Пакет провайдера ставится отдельно.

## Быстрый старт

Облачная модель:

```bash
npm install @ai-sdk/anthropic
```

```ts
import { anthropic } from '@ai-sdk/anthropic';

import { createModerator } from '@drennae-slova/ai';

const moderator = createModerator({
  ai: { model: anthropic('claude-haiku-5-5') },
});

const result = await moderator.check('Тренер, ты ничтожество');
```

Пример ответа:

```json
{
  "isProfane": true,
  "source": "ai",
  "matches": [],
  "category": "insult",
  "status": "done"
}
```

Ключ провайдера хранится только на сервере, например в `ANTHROPIC_API_KEY`. Не передавайте его в браузер и не импортируйте этот пакет в клиентский код.

Создайте `moderator` один раз на приложение: кеш в памяти живёт внутри него.

### Локальная модель

Подойдёт любой сервер с OpenAI-совместимым API, например Ollama. Этот пример не проверялся на живом сервере.

```bash
npm install @ai-sdk/openai-compatible
```

```ts
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

import { createModerator } from '@drennae-slova/ai';

const ollama = createOpenAICompatible({
  name: 'ollama',
  baseURL: 'http://localhost:11434/v1',
  supportsStructuredOutputs: true,
});

const moderator = createModerator({
  ai: { model: ollama('имя-модели'), timeoutMs: 10_000 },
});
```

Модель должна уметь отвечать в JSON по схеме. Иначе каждая проверка закончится со `status: 'error'`.

### Своя модель без облака

`drennaeModel` ищет угрозы внутри Node.js: без ключа и отдельного сервера.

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

| Поле        | Что делает                                                          | По умолчанию                      |
| ----------- | ------------------------------------------------------------------- | --------------------------------- |
| `weights`   | Обученные веса: `model`, `revision`, `threshold`, `bias`, `weights` | обязательно                       |
| `threshold` | Порог от 0 до 1. Ниже: больше угроз и больше ложных пометок         | из `weights`                      |
| `cacheDir`  | Папка для скачанной модели                                          | папка `@huggingface/transformers` |

`load()` скачивает модель (около 135 МБ) и загружает её в память. Вызовите его при старте, иначе первые проверки не уложатся в `timeoutMs` и пройдут только по правилам.

- Находит только категорию `threat`. `categories` и `instructions` не действуют.
- Занимает около 550 МБ памяти.
- Ошибается: используйте ответ как пометку для модератора, а не для блокировки.
- Готовых весов в пакете пока нет.
- На Mac с процессором Intel работает только `@huggingface/transformers` версии 3.

## Режимы

| `mode`   | Что делает                                                          | Когда включён сам |
| -------- | ------------------------------------------------------------------- | ----------------- |
| `native` | Только правила из `core`. Модель не вызывается                      | нет `ai`          |
| `hybrid` | Сначала правила. Модель вызывается, только если они ничего не нашли | есть `ai`         |
| `ai`     | Модель проверяет каждый текст. `matches` всегда пустой              | никогда           |

Модель может только добавить запрет. Снять запрет правил она не может.

В режиме `ai` мат без оскорбления не попадает в категории по умолчанию. Добавьте свою категорию, например `profanity`, или берите `hybrid`.

## Настройки `createModerator`

| Поле       | Что делает                       | По умолчанию                  |
| ---------- | -------------------------------- | ----------------------------- |
| `mode`     | Режим проверки                   | `hybrid`, без `ai` — `native` |
| `filter`   | Свой фильтр из `createFilter`    | `ru`, `be`, `en`, только мат  |
| `ai`       | Настройки модели, таблица ниже   | нет                           |
| `onResult` | Вызывается после каждой проверки | нет                           |

Настройки `ai`:

| Поле           | Что делает                                                                              | По умолчанию                  |
| -------------- | --------------------------------------------------------------------------------------- | ----------------------------- |
| `model`        | Модель из AI SDK                                                                        | обязательно                   |
| `categories`   | Что запрещать                                                                           | `insult`, `threat`, `hate`    |
| `instructions` | Правила вашего сайта, например «критика тренера разрешена»                              | нет                           |
| `timeoutMs`    | Предел на один текст вместе с кешем. Очередь в `checkMany` не считается                 | `2000`                        |
| `onError`      | Что делать при ошибке: `allow` пропустить, `block` запретить, `native` решить правилами | `native`                      |
| `maxLength`    | Длина одного запроса в символах. Длинный текст делится на куски, не больше 10           | `2000`                        |
| `cache`        | Свой кеш или `false`                                                                    | в памяти, 1000 записей на час |
| `concurrency`  | Сколько запросов к модели идёт сразу в одном вызове `check` или `checkMany`             | `5`                           |

Повторов после ошибки нет, чтобы не выйти за `timeoutMs`. Текст, в котором больше 10 кусков, считается ошибкой и попадает в `onError`.

### Ошибки

При таймауте, сбое провайдера или неверном ответе `status` равен `error`. Ошибки не попадают в кеш. Следите за их числом через `onResult`: неверный ключ тоже выглядит как `status: 'error'`.

Если вы сами отменили проверку через `signal`, промис отклоняется с причиной отмены.

```ts
await moderator.check(text, { signal: request.signal });
```

### Много текстов

`checkMany` сохраняет порядок и проверяет одинаковые тексты один раз.

```ts
const results = await moderator.checkMany(['Привет', 'Пока']);
```

### Расходы и журнал

`onResult` получает `{ result, durationMs, usage, isCached }`. Отдельного поля с текстом нет, но в `result.matches` лежат найденные правилами слова.

```ts
createModerator({
  ai: { model },
  onResult: ({ result, durationMs, usage }) => {
    console.log(result.status, durationMs, usage?.inputTokens);
  },
});
```

`usage` есть, только если модель вызывалась и провайдер прислал число токенов.

## Кеш в Redis

Кеш в памяти свой у каждого процесса. Для нескольких серверов возьмите общий. Пример не проверялся на живом Redis.

```ts
import { createClient } from 'redis';

import type { ModerationCache } from '@drennae-slova/ai';

const redis = await createClient({ url: process.env.REDIS_URL }).connect();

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

Ключ — это SHA-256 от текста и настроек. Сам текст в кеш не попадает. Если кеш сломан или отвечает дольше 250 мс, проверка идёт без него.

В ключ входят провайдер и имя модели, но не её параметры. Если вы поменяли их через middleware, очистите кеш.

Настройки кеша в памяти: `createMemoryCache({ maxSize: 5000, ttlMs: 600_000 })`.

## Обработчик для Next.js

```ts
import { moderator } from '@/lib/moderator';
import { getSession } from '@/lib/session';

// app/api/moderation/route.ts
import { createModerationHandler } from '@drennae-slova/ai';

export const POST = createModerationHandler({
  moderator,
  authorize: async (request) => {
    const session = await getSession(request);

    return session !== null;
  },
});
```

`getSession` здесь ваш. Обработчик работает везде, где есть `Request` и `Response`.

`authorize` обязателен: без него любой сможет тратить ваши деньги на модель. Добавьте и ограничение частоты запросов, в пакете его нет.

Запрос: `POST` с JSON `{ "text": "..." }`. Ответ `200` содержит результат проверки, остальные ответы содержат `{ "error": "..." }`.

| Код   | Когда                                                   |
| ----- | ------------------------------------------------------- |
| `400` | Тело не JSON или нет строки `text`                      |
| `401` | `authorize` вернул `false`                              |
| `405` | Метод не `POST`                                         |
| `413` | Текст длиннее `maxLength`, по умолчанию 10 000 символов |
| `415` | `Content-Type` не `application/json`                    |
| `500` | Внутренняя ошибка, подробности не отдаются              |

Проверка в браузере нужна для подсказки. Проверяйте текст ещё раз на сервере, когда сохраняете его.

## Проверка в очереди

Модель отвечает медленнее правил. Можно сразу сохранить текст, а модель вызвать в фоне. Пример обработчика задачи, функции `reviews` здесь ваши:

```ts
const handleJob = async (reviewId: string) => {
  const review = await reviews.findById(reviewId);
  const result = await moderator.check(review.text);

  if (result.status === 'error') {
    throw new Error('Moderation failed');
  }

  if (result.isProfane) {
    await reviews.sendToModerator(reviewId, result.category);
  }
};
```

Ошибка вернёт задачу в очередь, и очередь повторит её по своим правилам.

## Что уходит провайдеру

- текст пользователя целиком, без очистки от личных данных;
- список `categories` и ваши `instructions`.

В режиме `hybrid` текст не уходит, если сработали правила. Имя, почту и другие данные о пользователе пакет не добавляет. Проверьте, что политика вашего сайта разрешает передачу текстов провайдеру, или возьмите локальную модель.

## Ограничения

- Модель ошибается в обе стороны и может ответить по-разному на один текст. Лучше отправить текст живому модератору, чем сразу удалить.
- Текст передаётся модели как данные, а команды внутри него она должна игнорировать. Это снижает риск обмана, но не убирает его.
- Длинный текст проверяется кусками. Фразу на стыке кусков модель может не понять.
- Модель не видит переписку и автора, только один текст.
