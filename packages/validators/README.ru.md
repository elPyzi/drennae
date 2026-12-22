# @drennae-slova/validators

[English](https://github.com/elPyzi/drennae/blob/main/packages/validators/README.md) · Русский

Правило `notProfane()` для библиотек валидации. Отклоняет текст с матом на русском, белорусском и английском.

```bash
npm install @drennae-slova/validators
```

`notProfane()` возвращает функцию: `true`, если мата нет, иначе `false`. Поэтому она подходит к любой библиотеке, которая принимает свою проверку.

## Zod

```ts
z.string().max(500).refine(notProfane(), 'Уберите нецензурные слова');
```

Работает с Zod 3, Zod 4 и `zod/mini`. С React Hook Form передайте схему в `zodResolver(schema)`.

## Valibot

```ts
v.pipe(v.string(), v.check(notProfane(), 'Уберите нецензурные слова'));
```

## Yup

```ts
const check = notProfane();

yup
  .string()
  .test('not-profane', 'Уберите нецензурные слова', (text) =>
    check(text ?? ''),
  );
```

## ArkType

```ts
type('string').narrow(
  (text, ctx) => check(text) || ctx.mustBe('без нецензурных слов'),
);
```

## Joi

```ts
Joi.string().custom((text: string, helpers) =>
  check(text) ? text : helpers.message({ custom: 'Уберите нецензурные слова' }),
);
```

## Настройки

| Поле        | Что делает                                            |
| ----------- | ----------------------------------------------------- |
| `filter`    | Свой фильтр из `createFilter`                         |
| `moderator` | Проверка через `@drennae-slova/ai`, только на сервере |

С `moderator` правило асинхронное:

| Библиотека | Как подключить                               |
| ---------- | -------------------------------------------- |
| Zod        | `parseAsync` или `safeParseAsync`            |
| Valibot    | `pipeAsync`, `checkAsync` и `safeParseAsync` |
| Yup        | `validate`, без `validateSync`               |
| Joi        | `external` и `validateAsync`                 |
| ArkType    | не поддерживает асинхронные правила          |
