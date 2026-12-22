# @drennae-slova/core

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/core/README.ru.md)

**Profanity filter for Russian, Belarusian and English.** No dependencies, about 15 KB gzipped with all three languages, works in the browser and in Node.js.

```bash
npm install @drennae-slova/core
```

- **Knows word forms.** One root covers its prefixes and endings, so "Scunthorpe" and "застрахуй" pass.
- **Catches tricks:** `s h i t`, `sh*t`, `shiiiit`, `suka`, `сyка`.
- **Two levels:** `strong` for swearing, `mild` for rude words too.
- **Bring your own words or a whole language.**

---

## Contents

- [Quick start](#quick-start)
- [What it catches](#what-it-catches)
- [Options](#options)
- [Your own words](#your-own-words)
- [Your own language](#your-own-language)
- [Limitations](#limitations)

---

## Quick start

```ts
import { be, createFilter, en, isProfane, ru } from '@drennae-slova/core';

isProfane('what a shit court'); // true, all languages, level "strong"

const filter = createFilter({ languages: [ru, be, en], level: 'mild' });
```

| Method         | Returns                         |
| -------------- | ------------------------------- |
| `check(text)`  | `true` if there is a bad word   |
| `find(text)`   | List of matches                 |
| `censor(text)` | Text with the words hidden      |
| `split(text)`  | Text in parts, for highlighting |

```ts
filter.find('what a shit court');
// [{ word: 'shit', censored: '****', start: 7, end: 11, language: 'en', level: 'strong' }]
```

Create a filter once and reuse it: it remembers words it has already checked.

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

| Option        | What it does                                                                                                | Default  |
| ------------- | ----------------------------------------------------------------------------------------------------------- | -------- |
| `languages`   | Built-in `ru`, `be`, `en` or your own                                                                       | required |
| `level`       | `strong`: swearing only. `mild`: also rude words such as "idiot"                                            | `strong` |
| `detect`      | Which tricks to catch, see the table above. Each can be set to `false`                                      | all on   |
| `ignoreWords` | Words to allow. `козлов*` allows every word with that beginning                                             | `[]`     |
| `extraRoots`  | Your own roots, by language code                                                                            | `{}`     |
| `censorWith`  | One symbol is repeated to the word length, a longer string replaces the word, a function receives the match | `*`      |

---

## Your own words

```ts
const filter = createFilter({
  languages: [ru, en],
  level: 'mild',
  ignoreWords: ['козлов*'],
  extraRoots: {
    en: [{ root: 'noob', endings: ['', 's'], level: 'mild' }],
  },
});

filter.censor('two noobs here'); // 'two ***** here'
```

Without `endings`, every word that begins with the root is caught, prefixes included.

---

## Your own language

```ts
import type { Language } from '@drennae-slova/core';

const de: Language<'de'> = {
  code: 'de',
  prefixes: ['ver'],
  roots: [{ root: 'scheiß', level: 'strong' }],
  exceptions: [],
  similarChars: { '0': 'o' },
};
```

| Field            | What it is                                                            |
| ---------------- | --------------------------------------------------------------------- |
| `prefixes`       | Prefixes allowed before any root                                      |
| `roots`          | Roots with a level, their own endings and prefixes if needed          |
| `exceptions`     | Clean words that look like bad ones. `*` at the end allows any ending |
| `similarChars`   | Symbols that stand for a letter                                       |
| `translit`       | How the language is written in Latin letters                          |
| `letterVariants` | Letters to treat as one                                               |

---

## Limitations

- `mild` rejects some surnames, for example Козлов or Dick. Use `strong` for name fields.
- Threats and insults without bad words are not found. See `@drennae-slova/ai`.
- Limit the text length: a long text takes longer to check.

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
