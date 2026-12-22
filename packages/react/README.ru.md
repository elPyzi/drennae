# @drennae-slova/react

[English](https://github.com/elPyzi/drennae/blob/main/packages/react/README.md) · Русский

Проверка текста на мат в React: хук, поля ввода и вывод текста. Русский, белорусский и английский. Стилей в пакете нет. Нужен React 18 или 19.

```bash
npm install @drennae-slova/react
```

| Что                                   | Зачем                                             |
| ------------------------------------- | ------------------------------------------------- |
| `ProfanityInput`, `ProfanityTextarea` | Поле, которое само отмечает мат                   |
| `validateProfanity`                   | Правило для React Hook Form                       |
| `useProfanity`                        | Хук для своего интерфейса и проверки через модель |
| `ProfanityText`                       | Вывод чужого текста: скрыть или подсветить мат    |

**Повторяйте проверку на сервере.** Проверку в браузере легко обойти.

## Обычная форма

```tsx
import { ProfanityTextarea } from '@drennae-slova/react';

<form
  action="/reviews"
  method="post"
>
  <label>
    Отзыв
    <ProfanityTextarea
      name="text"
      message="Уберите нецензурные слова"
    />
  </label>
  <button>Отправить</button>
</form>;
```

С `message` браузер не отправит форму и покажет ваш текст.

## useState

```tsx
const [text, setText] = useState('');

<ProfanityInput
  value={text}
  onChange={(event) => setText(event.target.value)}
  onProfanity={(matches) => setHasError(matches.length > 0)}
/>;
```

## React Hook Form

`Controller` не нужен.

```tsx
const { register, formState } = useForm({ defaultValues: { text: '' } });

<ProfanityInput
  {...register('text', {
    validate: validateProfanity({ message: 'Уберите нецензурные слова' }),
  })}
/>;
{
  formState.errors.text && <p role="alert">{formState.errors.text.message}</p>;
}
```

Проверка через модель. Правило становится асинхронным:

```tsx
validateProfanity({
  message: 'Уберите нецензурные слова',
  mode: 'hybrid',
  ai: { api: '/api/moderate' },
});
```

`setValue` из React Hook Form меняет поле без события. Пометка на поле обновится при следующей перерисовке или потере фокуса. На `validate` это не влияет.

## Настройки полей

| Проп                    | Что делает                                                 | По умолчанию    |
| ----------------------- | ---------------------------------------------------------- | --------------- |
| `filter`                | Свой фильтр из `createFilter`                              | `defaultFilter` |
| `checkOn`               | `input`: проверять при вводе, `blur`: при потере фокуса    | `input`         |
| `onProfanity`           | Получает новый список слов. Пустой список: текст исправлен |                 |
| `message`               | Текст ошибки для браузера. Блокирует отправку формы        |                 |
| `children` или `render` | Свой элемент вместо обычного поля. Передавайте что-то одно |                 |

Остальные пропсы уходят в поле. Пока в тексте есть мат, у поля есть `aria-invalid="true"` и `data-profane`:

```css
input[data-profane] {
  border-color: crimson;
}
```

При `checkOn="blur"` уже найденная ошибка исчезает сразу после правки. Если отправить форму клавишей Enter, потери фокуса не будет. Когда нужна блокировка отправки, оставьте `input`.

Эти поля проверяют только по правилам. Для модели берите `validateProfanity` или хук.

## Свой элемент

`ref` и обработчики объединяются, `className` и `style` складываются. При совпадении остальных пропсов побеждает ваш элемент. Он должен передавать `ref` и `onChange` дальше.

### Mantine

```tsx
<ProfanityInput {...register('nick')}>
  <TextInput label="Ник" />
</ProfanityInput>

<ProfanityInput {...register('nick')} render={<TextInput label="Ник" />} />
```

### shadcn/ui

Не покрыто тестами.

```tsx
<ProfanityInput
  {...register('nick')}
  render={<Input placeholder="Ник" />}
/>
```

### MUI

Не покрыто тестами. `TextField` удобнее подключить через хук:

```tsx
const { isProfane, fieldProps } = useProfanity(text);

<TextField
  label="Ник"
  value={text}
  onChange={(event) => setText(event.target.value)}
  onBlur={fieldProps.onBlur}
  error={isProfane}
  helperText={isProfane ? 'Уберите нецензурные слова' : undefined}
/>;
```

### Ant Design

Не покрыто тестами. С React Hook Form для Ant Design нужен `Controller`.

```tsx
const { isProfane, fieldProps, errorProps } = useProfanity(text);

<Input
  {...fieldProps}
  value={text}
  onChange={(event) => setText(event.target.value)}
  status={isProfane ? 'error' : undefined}
/>;
{
  isProfane && <p {...errorProps}>Уберите нецензурные слова</p>;
}
```

## Хук

```tsx
const { isProfane, fieldProps, errorProps } = useProfanity(text);

<textarea
  {...fieldProps}
  value={text}
  onChange={(event) => setText(event.target.value)}
/>;
{
  isProfane && <p {...errorProps}>Уберите нецензурные слова</p>;
}
```

| Режим    | Что делает                                                      |
| -------- | --------------------------------------------------------------- |
| `native` | Только правила, без сети. Режим по умолчанию                    |
| `ai`     | Только модель                                                   |
| `hybrid` | Сначала правила. Если они ничего не нашли, текст смотрит модель |

```tsx
const { status, category, check } = useProfanity(text, {
  mode: 'hybrid',
  ai: { api: '/api/moderate', checkOn: 'pause' },
});
```

**Ключ от модели не должен попасть в браузер.** В `api` указывайте адрес своего сервера. Ключ хранится там, запрос к модели отправляет сервер.

Хук отправляет `POST` с телом `{ "text": "..." }` и ждёт `ModerationResult` из `@drennae-slova/core`:

```json
{
  "isProfane": true,
  "source": "ai",
  "matches": [],
  "category": "insult",
  "status": "done"
}
```

Ответ другой формы считается ошибкой.

| Поле `ai`   | Что делает                                                                       | По умолчанию |
| ----------- | -------------------------------------------------------------------------------- | ------------ |
| `api`       | Адрес вашего сервера                                                             | обязательно  |
| `checkOn`   | `blur`: при потере фокуса, `pause`: после паузы в наборе, `manual`: по `check()` | `blur`       |
| `pauseMs`   | Длина паузы                                                                      | `800`        |
| `minLength` | Текст короче не отправляется                                                     | `10`         |
| `onError`   | При ошибке `allow` пропускает, `block` отклоняет, `native` проверяет правилами   | `allow`      |
| `headers`   | Свои заголовки                                                                   |              |
| `request`   | Своя функция запроса вместо `fetch`                                              |              |

| Поле результата | Что в нём                                                               |
| --------------- | ----------------------------------------------------------------------- |
| `isProfane`     | Найден ли мат                                                           |
| `source`        | Кто нашёл: `rules`, `ai` или `null`                                     |
| `matches`       | Слова с позициями. В режиме `ai` список пуст                            |
| `censored`      | Текст, где слова из `matches` скрыты                                    |
| `category`      | Категория от модели                                                     |
| `status`        | `idle`, `checking`, `done` или `error`. В режиме `native` всегда `done` |
| `check`         | Проверяет последний текст. Один и тот же текст дважды не отправляет     |
| `fieldProps`    | `aria-invalid`, `aria-describedby`, `onBlur` для поля                   |
| `errorProps`    | `id` и `role="alert"` для текста ошибки                                 |

Новый текст отменяет старый запрос. Тогда промис из `check()` завершится ошибкой `AbortError`, её нужно поймать:

```tsx
const handleSubmit = async () => {
  try {
    const { isProfane } = await check();

    if (!isProfane) {
      await send(text);
    }
  } catch {
    return;
  }
};
```

Если у поля есть подсказка, передайте её `id` в `describedBy`.

## ProfanityText

Работает и в серверных компонентах React.

```tsx
<ProfanityText text={comment} />
<ProfanityText text={comment} mode="highlight" className="bad-word" />
<ProfanityText
  text={comment}
  renderMatch={({ word }) => <Spoiler>{word}</Spoiler>}
/>
```

Каждое найденное слово лежит в `span`, остальной текст выводится без обёртки. Уровень слова есть в атрибуте:

```css
[data-profanity='strong'] {
  background: pink;
}
```

| Проп                 | Что делает                                                   | По умолчанию    |
| -------------------- | ------------------------------------------------------------ | --------------- |
| `text`               | Текст                                                        | обязательно     |
| `filter`             | Свой фильтр                                                  | `defaultFilter` |
| `mode`               | `censor`: скрыть, `highlight`: показать и обернуть           | `censor`        |
| `className`, `style` | Стили найденного слова                                       |                 |
| `censoredLabel`      | Что прочитает скринридер вместо звёздочек                    | `скрытое слово` |
| `renderMatch`        | Свой вывод слова. С `mode`, стилями и подписью не сочетается |                 |

## Доступность

- Поле с матом получает `aria-invalid="true"`.
- `errorProps` и `fieldProps` связывают ошибку с полем. Скринридер прочитает её сразу.
- Вместо звёздочек скринридер читает `censoredLabel`.
- Не показывайте ошибку только цветом. Добавьте текст.
- Подпись поля задаёте вы: через `label` или `aria-label`.
