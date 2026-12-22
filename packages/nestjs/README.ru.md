# @drennae-slova/nestjs

[English](https://github.com/elPyzi/drennae/blob/main/packages/nestjs/README.md) · Русский

Модуль NestJS для проверки текста на мат: русский, белорусский и английский. Настройки задаются один раз, декоратор и сервис берут их из модуля.

```bash
npm install @drennae-slova/nestjs class-validator
```

## Подключение

```ts
import { ProfanityModule } from '@drennae-slova/nestjs';

@Module({
  imports: [ProfanityModule.forRoot({ filter: { ignoreWords: ['веб'] } })],
})
export class AppModule {}
```

Модуль глобальный, в другие модули его импортировать не нужно. `forRoot()` без настроек включает все три языка.

## Декоратор

```ts
import { IsString, MaxLength } from 'class-validator';

import { IsNotProfane } from '@drennae-slova/nestjs';

class CreateReviewDto {
  @IsString()
  @MaxLength(500)
  @IsNotProfane({ message: 'Уберите нецензурные слова' })
  text: string;
}
```

Импортируйте `IsNotProfane` только из `@drennae-slova/nestjs`. Декоратор из `@drennae-slova/class-validator` не знает о настройках модуля.

Для одного поля можно задать свой фильтр: `@IsNotProfane({ filter })`. Без модуля декоратор работает с настройками по умолчанию.

## Сервис

```ts
import { ProfanityService } from '@drennae-slova/nestjs';

constructor(private readonly profanity: ProfanityService) {}
```

| Метод                 | Что делает                                     |
| --------------------- | ---------------------------------------------- |
| `isProfane(text)`     | Есть ли мат                                    |
| `find(text)`          | Найденные слова с позициями                    |
| `split(text)`         | Текст кусками, для подсветки                   |
| `censor(text)`        | Заменяет мат на звёздочки                      |
| `moderate(text)`      | Полная проверка: правила и AI, если он включён |
| `moderateMany(texts)` | То же для списка                               |

Первые четыре метода работают только по правилам, даже если включён AI.

## AI

```bash
npm install @drennae-slova/ai ai zod @ai-sdk/anthropic
```

```ts
ProfanityModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    ai: {
      model: createAnthropic({
        apiKey: config.getOrThrow('ANTHROPIC_API_KEY'),
      })('claude-haiku-5-5'),
    },
  }),
});
```

DTO менять не нужно: `@IsNotProfane()` начнёт спрашивать модель. По умолчанию сначала работают правила, и мат отклоняется без запроса. Остальные настройки описаны в `@drennae-slova/ai`.

С AI проверка асинхронная. `ValidationPipe` это поддерживает, а `validateSync` ответа модели не дождётся и пропустит текст.

### Пометка угроз без облака

```bash
npm install @drennae-slova/ai ai zod @huggingface/transformers@3
```

```ts
import { drennaeModel } from '@drennae-slova/ai';

ProfanityModule.forRoot({
  filter: { level: 'mild' },
  ai: { model: drennaeModel({ weights }) },
});
```

С этой моделью `@IsNotProfane()` проверяет только правилами и угрозу не блокирует. Её помечает сервис:

```ts
const { category } = await this.profanity.moderate(text);
const isThreat = category === 'threat';
```

Модель загружается при старте приложения. Если загрузить её не удалось, приложение не запустится.

## Ограничения

- Настройка декоратора одна на процесс. Если запустить два приложения с разными настройками, сработает последняя.
- Пакеты выпускаются только как ES-модули. Проекту на CommonJS нужен Node.js 20.19 или новее.
