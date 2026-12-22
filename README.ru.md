# drennae-slova

[English](https://github.com/elPyzi/drennae/blob/main/README.md) · Русский

Фильтр мата для русского, белорусского и английского.

| Пакет                            | Что делает                                              |
| -------------------------------- | ------------------------------------------------------- |
| `@drennae-slova/core`            | Фильтр мата: движок и языки ru, be, en                  |
| `@drennae-slova/class-validator` | Декоратор IsNotProfane для class-validator              |
| `@drennae-slova/validators`      | Правило notProfane для Zod, Valibot, Yup, ArkType и Joi |
| `@drennae-slova/react`           | Хук и компоненты без стилей для React                   |
| `@drennae-slova/ai`              | Проверка смысла через модель, только для сервера        |
| `@drennae-slova/nestjs`          | Модуль, сервис и IsNotProfane для NestJS                |

## Быстрый старт

```ts
import { be, createFilter, en, isProfane, ru } from '@drennae-slova/core';

isProfane('Поле закрыто'); // false

const filter = createFilter({ languages: [ru, be, en] });

filter.check('Ты сyка'); // true
filter.censor('Ты сyка'); // 'Ты ****'
filter.find('Ты сyка'); // слова с позициями
filter.split('Ты сyка'); // текст кусками, для подсветки
```

## Что ставить

| Проект                                                         | Пакет                      |
| -------------------------------------------------------------- | -------------------------- |
| NestJS                                                         | `nestjs`                   |
| Express, Fastify и другие с Zod, Valibot, Yup, ArkType или Joi | `validators`               |
| `class-validator` без NestJS                                   | `class-validator`          |
| React                                                          | `react`                    |
| Проверка смысла на сервере                                     | `ai` вместе с любым из них |

## Express и Fastify

```ts
import { notProfane } from '@drennae-slova/validators';

const reviewSchema = z.object({
  text: z.string().max(500).refine(notProfane(), 'Уберите нецензурные слова'),
});

app.post('/reviews', (req, res) => {
  const result = reviewSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues });
    return;
  }

  res.status(201).json(result.data);
});
```

В Fastify схему можно подключить к маршруту через `fastify-type-provider-zod`. Этот вариант не проверялся.

## Настройки `createFilter`

| Поле          | Что делает                                                                                                              | По умолчанию |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------ |
| `languages`   | Языки: готовые `ru`, `be`, `en` или свои                                                                                | обязательно  |
| `level`       | `strong`: только мат, `mild`: ещё и грубые слова                                                                        | `strong`     |
| `detect`      | Какие обходы ловить: `similarChars` (сyка), `translit` (blyad), `spaced` (х у й), `masked` (п*зда), `repeated` (сууука) | все          |
| `ignoreWords` | Слова, которые проходят. `муд*` пропустит все слова с таким началом                                                     | `[]`         |
| `extraRoots`  | Свои корни по коду языка                                                                                                | `{}`         |
| `censorWith`  | Один символ повторяется по длине слова, строка длиннее ставится целиком, функция получает найденное слово               | `*`          |

## Как устроен `core`

| Папка               | Что внутри                                        |
| ------------------- | ------------------------------------------------- |
| `constants/`        | Значения по умолчанию и пределы                   |
| `models/`           | Типы                                              |
| `libs/`             | Чистые функции: работа с текстом и проверка языка |
| `services/compiler` | Превращает язык в регулярные выражения            |
| `services/matcher`  | Ищет слова в тексте                               |
| `services/filter`   | `createFilter` и `isProfane`                      |
| `languages/`        | Данные языков, по папке на язык                   |

Тесты лежат в `__tests__` рядом с кодом. Нашли ошибку в языке: добавьте строку в `languages/__tests__/fixtures`.

## Команды

Запускать из корня.

| Команда          | Что делает                                   |
| ---------------- | -------------------------------------------- |
| `bun install`    | Поставить зависимости                        |
| `bun run build`  | Проверить типы и собрать все пакеты в `dist` |
| `bun run lint`   | Проверить код                                |
| `bun run format` | Отформатировать                              |
| `bun run test`   | Запустить тесты                              |
