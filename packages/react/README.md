# @drennae-slova/react

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/react/README.ru.md)

**Profanity check for React: inputs, a hook and censored text.** Russian, Belarusian and English. No styles inside, React 18 and 19.

```bash
npm install @drennae-slova/react
```

| Export                                | What it is for                                           |
| ------------------------------------- | -------------------------------------------------------- |
| `ProfanityInput`, `ProfanityTextarea` | A field that marks bad words by itself                   |
| `validateProfanity`                   | A rule for React Hook Form                               |
| `useProfanity`                        | A hook for your own UI and for AI checks                 |
| `ProfanityText`                       | Shows someone else's text: hides or highlights bad words |

**Repeat the check on the server.** A browser check is easy to bypass.

---

## Contents

- [Quick start](#quick-start)
- [Field props](#field-props)
- [Your own element](#your-own-element)
- [Hook](#hook)
- [ProfanityText](#profanitytext)
- [Accessibility](#accessibility)

---

## Quick start

### Plain form

```tsx
import { ProfanityTextarea } from '@drennae-slova/react';

<form
  action="/reviews"
  method="post"
>
  <label>
    Review
    <ProfanityTextarea
      name="text"
      message="Please remove bad words"
    />
  </label>
  <button>Send</button>
</form>;
```

With `message` the browser doesn't submit the form and shows your text.

### useState

```tsx
<ProfanityInput
  value={text}
  onChange={(event) => setText(event.target.value)}
  onProfanity={(matches) => setHasError(matches.length > 0)}
/>
```

### React Hook Form

No `Controller` needed.

```tsx
<ProfanityInput
  {...register('text', {
    validate: validateProfanity({ message: 'Please remove bad words' }),
  })}
/>
```

To ask a model as well:

```tsx
validateProfanity({
  message: 'Please remove bad words',
  mode: 'hybrid',
  ai: { api: '/api/moderate' },
});
```

`setValue` changes the field without an event, so the mark on the field updates on the next render or blur. `validate` is not affected.

---

## Field props

| Prop                   | What it does                                                          | Default         |
| ---------------------- | --------------------------------------------------------------------- | --------------- |
| `filter`               | Your filter from `createFilter`                                       | `defaultFilter` |
| `checkOn`              | `input`: while typing. `blur`: when the field loses focus             | `input`         |
| `onProfanity`          | Receives the new list of words. An empty list means the text is fixed |                 |
| `message`              | Browser error text. Blocks the form                                   |                 |
| `children` or `render` | Your element instead of the default field. Pass one of them           |                 |

Other props go to the field. While the text has a bad word, the field has `aria-invalid="true"` and `data-profane`:

```css
input[data-profane] {
  border-color: crimson;
}
```

These fields use the rules only. For a model take `validateProfanity` or the hook.

---

## Your own element

Refs and handlers are merged, `className` and `style` are combined. For other props your element wins. It must pass `ref` and `onChange` down.

```tsx
// Mantine
<ProfanityInput {...register('nick')}>
  <TextInput label="Nick" />
</ProfanityInput>

// shadcn/ui, not covered by tests
<ProfanityInput {...register('nick')} render={<Input placeholder="Nick" />} />
```

MUI and Ant Design are easier to connect through the hook. Not covered by tests:

```tsx
const { isProfane, fieldProps } = useProfanity(text);

<TextField
  value={text}
  onChange={(event) => setText(event.target.value)}
  onBlur={fieldProps.onBlur}
  error={isProfane}
/>;
```

---

## Hook

```tsx
const { isProfane, fieldProps, errorProps } = useProfanity(text);

<textarea
  {...fieldProps}
  value={text}
  onChange={(event) => setText(event.target.value)}
/>;
{
  isProfane && <p {...errorProps}>Please remove bad words</p>;
}
```

| Mode     | What it does                                                   |
| -------- | -------------------------------------------------------------- |
| `native` | Rules only, no network. Default                                |
| `ai`     | Model only                                                     |
| `hybrid` | Rules first. If they find nothing, the model looks at the text |

```tsx
const { status, category, check } = useProfanity(text, {
  mode: 'hybrid',
  ai: { api: '/api/moderate', checkOn: 'pause' },
});
```

**Never put a model key in the browser.** `api` is the address of your own server, and the server calls the model. The hook sends `POST` with `{ "text": "..." }` and expects a `ModerationResult`:

```json
{
  "isProfane": true,
  "source": "ai",
  "matches": [],
  "category": "insult",
  "status": "done"
}
```

[`createModerationHandler`](https://github.com/elPyzi/drennae/tree/main/packages/ai#handler-for-nextjs) from `@drennae-slova/ai` gives you such an endpoint.

| `ai` field  | What it does                                                         | Default  |
| ----------- | -------------------------------------------------------------------- | -------- |
| `api`       | Address of your server                                               | required |
| `checkOn`   | `blur`, `pause` (after a pause in typing) or `manual` (on `check()`) | `blur`   |
| `pauseMs`   | Length of the pause                                                  | `800`    |
| `minLength` | Shorter text is not sent                                             | `10`     |
| `onError`   | On failure `allow` passes, `block` rejects, `native` uses the rules  | `allow`  |
| `headers`   | Your headers                                                         |          |
| `request`   | Your request function instead of `fetch`                             |          |

| Result field               | What is in it                                                         |
| -------------------------- | --------------------------------------------------------------------- |
| `isProfane`                | Is the text bad                                                       |
| `source`                   | Who found it: `rules`, `ai` or `null`                                 |
| `matches`                  | Words with positions. Empty in `ai` mode                              |
| `censored`                 | Text with `matches` hidden                                            |
| `category`                 | Category from the model                                               |
| `status`                   | `idle`, `checking`, `done` or `error`. Always `done` in `native` mode |
| `check`                    | Checks the latest text. The same text is not sent twice               |
| `fieldProps`, `errorProps` | Accessibility props for the field and the error text                  |

A new text cancels the previous request. The promise from `check()` then fails with `AbortError`, so catch it. If the field has a hint, pass its `id` in `describedBy`.

---

## ProfanityText

Works in React Server Components too.

```tsx
<ProfanityText text={comment} />
<ProfanityText text={comment} mode="highlight" className="bad-word" />
<ProfanityText
  text={comment}
  renderMatch={({ word }) => <Spoiler>{word}</Spoiler>}
/>
```

| Prop                 | What it does                                                         | Default         |
| -------------------- | -------------------------------------------------------------------- | --------------- |
| `text`               | The text                                                             | required        |
| `filter`             | Your filter                                                          | `defaultFilter` |
| `mode`               | `censor`: hide, `highlight`: show and wrap                           | `censor`        |
| `className`, `style` | Styles of the word                                                   |                 |
| `censoredLabel`      | What a screen reader says instead of the asterisks                   | `скрытое слово` |
| `renderMatch`        | Your own output. Can't be combined with `mode`, styles and the label |                 |

Each word is a `span` with its level: `[data-profanity='strong']`. The label is in Russian by default, set `censoredLabel` for other languages.

---

## Accessibility

- A field with a bad word gets `aria-invalid="true"`.
- `fieldProps` and `errorProps` link the error to the field, and a screen reader announces it.
- Don't show the error with colour only, add text.
- The field label is yours: `label` or `aria-label`.

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
