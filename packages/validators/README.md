# @drennae-slova/validators

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/validators/README.ru.md)

**One `notProfane()` rule for Zod, Valibot, Yup, ArkType and Joi.** Rejects text with swearing in Russian, Belarusian and English.

```bash
npm install @drennae-slova/validators
```

`notProfane()` returns a function: `true` when the text is clean, `false` otherwise. It fits any library that accepts a custom check.

---

## Quick start

### Zod

```ts
z.string().max(500).refine(notProfane(), 'Please remove bad words');
```

Works with Zod 3, Zod 4 and `zod/mini`. For React Hook Form pass the schema to `zodResolver(schema)`.

### Valibot

```ts
v.pipe(v.string(), v.check(notProfane(), 'Please remove bad words'));
```

### Yup

```ts
const check = notProfane();

yup
  .string()
  .test('not-profane', 'Please remove bad words', (text) => check(text ?? ''));
```

### ArkType

```ts
type('string').narrow(
  (text, ctx) => check(text) || ctx.mustBe('free of bad words'),
);
```

### Joi

```ts
Joi.string().custom((text: string, helpers) =>
  check(text) ? text : helpers.message({ custom: 'Please remove bad words' }),
);
```

---

## Options

| Option      | What it does                                             |
| ----------- | -------------------------------------------------------- |
| `filter`    | Your filter from `createFilter` in `@drennae-slova/core` |
| `moderator` | Check through `@drennae-slova/ai`, server only           |

With `moderator` the rule is asynchronous:

| Library | How to run it                                  |
| ------- | ---------------------------------------------- |
| Zod     | `parseAsync` or `safeParseAsync`               |
| Valibot | `pipeAsync`, `checkAsync` and `safeParseAsync` |
| Yup     | `validate`, not `validateSync`                 |
| Joi     | `external` and `validateAsync`                 |
| ArkType | asynchronous rules are not supported           |

---

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
