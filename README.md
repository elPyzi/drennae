# drennae-slova

English · [Русский](https://github.com/elPyzi/drennae/blob/main/README.ru.md)

**Profanity filter for Russian, Belarusian and English.** It understands prefixes, endings and the usual tricks for hiding a word, and plugs into NestJS, class-validator, Zod, React and React Hook Form.

```bash
npm install @drennae-slova/core
```

```ts
import { isProfane } from '@drennae-slova/core';

isProfane('what a sh*t court'); // true
isProfane('Scunthorpe'); // false
```

- **Knows word forms.** A root is matched together with its prefixes and endings, so one entry covers many words, and "Scunthorpe" or "застрахуй" pass.
- **Catches tricks.** `s h i t`, `sh*t`, `shiiiit`, `suka` and `сyка` with a Latin letter inside.
- **Two levels.** `strong` finds swearing, `mild` also finds rude words.
- **Runs anywhere.** No dependencies in the core, about 15 KB gzipped with all three languages, same result in the browser and in Node.js.
- **Optional AI.** A model on your server can catch insults and threats that contain no bad words.

_Drennae slova_ (дрэннае слова) is Belarusian for "a bad word".

---

## Contents

- [Packages](#packages)
- [Quick start](#quick-start)
- [What it catches](#what-it-catches)
- [Options](#options)
- [Accuracy](#accuracy)
- [Limitations](#limitations)
- [Development](#development)

---

## Packages

| Package                                                                                                  | What it gives you                                                |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [`@drennae-slova/core`](https://github.com/elPyzi/drennae/tree/main/packages/core)                       | The filter itself                                                |
| [`@drennae-slova/nestjs`](https://github.com/elPyzi/drennae/tree/main/packages/nestjs)                   | Module, service and `@IsNotProfane()` with shared settings       |
| [`@drennae-slova/class-validator`](https://github.com/elPyzi/drennae/tree/main/packages/class-validator) | `@IsNotProfane()` for projects without NestJS                    |
| [`@drennae-slova/validators`](https://github.com/elPyzi/drennae/tree/main/packages/validators)           | `notProfane()` for Zod, Valibot, Yup, ArkType and Joi            |
| [`@drennae-slova/react`](https://github.com/elPyzi/drennae/tree/main/packages/react)                     | Inputs, `useProfanity` hook, censored text, React Hook Form rule |
| [`@drennae-slova/ai`](https://github.com/elPyzi/drennae/tree/main/packages/ai)                           | Checks through a language model, server only                     |

Install only the package you need, it brings `core` with it.

---

## Quick start

### NestJS

```ts
import { IsNotProfane, ProfanityModule } from '@drennae-slova/nestjs';

@Module({
  imports: [ProfanityModule.forRoot({ filter: { level: 'mild' } })],
})
export class AppModule {}

class CreateReviewDto {
  @IsString()
  @MaxLength(500)
  @IsNotProfane()
  text: string;
}
```

### Zod

```ts
import { notProfane } from '@drennae-slova/validators';

const reviewSchema = z.object({
  text: z.string().max(500).refine(notProfane(), 'Please remove bad words'),
});
```

### React Hook Form

```tsx
import { ProfanityInput, validateProfanity } from '@drennae-slova/react';

<ProfanityInput
  {...register('text', {
    validate: validateProfanity({ message: 'Please remove bad words' }),
  })}
/>;
```

### Plain TypeScript

```ts
import { be, createFilter, en, ru } from '@drennae-slova/core';

const filter = createFilter({ languages: [ru, be, en], level: 'mild' });

filter.check('what a shit court'); // true
filter.censor('what a shit court'); // 'what a **** court'
filter.find('what a shit court'); // matches with positions and levels
filter.split('what a shit court'); // text in parts, for highlighting
```

---

## What it catches

| Trick                                    | Example          | `detect` key   |
| ---------------------------------------- | ---------------- | -------------- |
| Look-alike letters from another alphabet | `сyка`           | `similarChars` |
| Russian and Belarusian in Latin letters  | `suka`           | `translit`     |
| Spaces between letters                   | `s h i t`        | `spaced`       |
| Masked letters                           | `sh*t`, `п*здец` | `masked`       |
| Repeated letters                         | `shiiiit`        | `repeated`     |

---

## Options

Options of `createFilter`. `ProfanityModule.forRoot({ filter })` accepts the same ones.

| Option        | What it does                                                                                                | Default  |
| ------------- | ----------------------------------------------------------------------------------------------------------- | -------- |
| `languages`   | Built-in `ru`, `be`, `en` or your own                                                                       | required |
| `level`       | `strong`: swearing only. `mild`: also rude words such as "idiot"                                            | `strong` |
| `detect`      | Which tricks to catch, see the table above. Each can be set to `false`                                      | all on   |
| `ignoreWords` | Words to allow. `козлов*` allows every word with that beginning                                             | `[]`     |
| `extraRoots`  | Your own roots, by language code                                                                            | `{}`     |
| `censorWith`  | One symbol is repeated to the word length, a longer string replaces the word, a function receives the match | `*`      |

---

## Accuracy

Measured on public sets of comments: Russian from ok.ru, English from Wikipedia.

| Language | Level    | Toxic comments caught | Clean comments rejected by mistake |
| -------- | -------- | --------------------- | ---------------------------------- |
| Russian  | `strong` | 48%                   | 0.2%                               |
| Russian  | `mild`   | 82%                   | 1.6%                               |
| English  | `strong` | 74%                   | 1.1%                               |
| English  | `mild`   | 97%                   | 3.5%                               |

`strong` ignores insults without swearing on purpose, and the sets count them as toxic. Some roots were chosen while looking at the same sources, so expect slightly lower numbers on your texts. Belarusian has not been measured this way.

**Which level to choose.** Use `strong` when a text is blocked with no human review. Use `mild` for reviews, titles and profiles.

---

## Limitations

- **Names.** `mild` rejects some surnames, for example Козлов or Dick. Use `strong` for name fields.
- **Threats without bad words** are invisible to the rules. See `@drennae-slova/ai`.
- **A browser check is only a hint.** Repeat it on the server.
- **ES modules only.** CommonJS projects need Node.js 20.19 or newer.

---

## Development

```bash
bun install
bun run build    # type-check and build every package
bun run test
bun run lint
bun run format
```

Found a wrong word? Add a line to `packages/core/src/languages/__tests__/fixtures` and open a pull request or an [issue](https://github.com/elPyzi/drennae/issues).

## License

MIT
