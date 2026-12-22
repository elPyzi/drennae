# @drennae-slova/core

[English](https://github.com/elPyzi/drennae/blob/main/packages/core/README.md) · Русский

Фильтр мата для русского, белорусского и английского. Без зависимостей, работает в браузере и в Node.js.

```bash
npm install @drennae-slova/core
```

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

## Настройки `createFilter`

| Поле          | Что делает                                                                                                              | По умолчанию |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------ |
| `languages`   | Языки: готовые `ru`, `be`, `en` или свои                                                                                | обязательно  |
| `level`       | `strong`: только мат, `mild`: ещё и грубые слова                                                                        | `strong`     |
| `detect`      | Какие обходы ловить: `similarChars` (сyка), `translit` (blyad), `spaced` (х у й), `masked` (п*зда), `repeated` (сууука) | все          |
| `ignoreWords` | Слова, которые проходят. `муд*` пропустит все слова с таким началом                                                     | `[]`         |
| `extraRoots`  | Свои корни по коду языка                                                                                                | `{}`         |
| `censorWith`  | Один символ повторяется по длине слова, строка длиннее ставится целиком, функция получает найденное слово               | `*`          |

## Имена и фамилии

На уровне `mild` под фильтр попадают некоторые фамилии: Козлов, Дураков. Для полей с именем берите `strong` или добавьте слова в `ignoreWords`: `['козлов*']`.
