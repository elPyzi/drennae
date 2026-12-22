# @drennae-slova/class-validator

[English](https://github.com/elPyzi/drennae/blob/main/packages/class-validator/README.md) · Русский

Декоратор `@IsNotProfane()` для DTO. Отклоняет текст с матом на русском, белорусском и английском.

```bash
npm install @drennae-slova/class-validator class-validator
```

```ts
import { IsString, MaxLength } from 'class-validator';

import { IsNotProfane } from '@drennae-slova/class-validator';

class CreateReviewDto {
  @IsString()
  @MaxLength(500)
  @IsNotProfane({ message: 'Уберите нецензурные слова' })
  text: string;
}
```

Проекту на NestJS нужен `@drennae-slova/nestjs`: в нём тот же декоратор берёт настройки из модуля.

Имя правила в ошибке: `isNotProfane`.

## Настройки

Принимает обычные настройки `class-validator`: `message`, `each`, `groups`, `always`, `context`. И одно из двух:

| Поле        | Что делает                                                         |
| ----------- | ------------------------------------------------------------------ |
| `filter`    | Свой фильтр из `createFilter`                                      |
| `moderator` | Проверка через `@drennae-slova/ai`. Правило становится асинхронным |

С `moderator` вызывайте `validate`, а не `validateSync`: синхронная проверка пропускает асинхронные правила. `ValidationPipe` в NestJS подходит.

Всегда ставьте `@MaxLength`: длинный текст проверяется дольше.
