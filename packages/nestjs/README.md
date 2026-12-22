# @drennae-slova/nestjs

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/nestjs/README.ru.md)

**Profanity filter for NestJS.** Configure it once in the module, and both the `@IsNotProfane()` decorator and `ProfanityService` use the same settings. Russian, Belarusian and English.

```bash
npm install @drennae-slova/nestjs class-validator
```

---

## Contents

- [Quick start](#quick-start)
- [Service](#service)
- [AI checks](#ai-checks)
- [Limitations](#limitations)

---

## Quick start

**1. Add the module.** It is global, other modules don't need to import it.

```ts
import { ProfanityModule } from '@drennae-slova/nestjs';

@Module({
  imports: [ProfanityModule.forRoot({ filter: { level: 'mild' } })],
})
export class AppModule {}
```

`forRoot()` without options turns on all three languages and the `strong` level. All filter options are described in [`@drennae-slova/core`](https://github.com/elPyzi/drennae/tree/main/packages/core#options).

**2. Mark the fields.**

```ts
import { IsNotProfane } from '@drennae-slova/nestjs';

class CreateReviewDto {
  @IsString()
  @MaxLength(500)
  @IsNotProfane({ message: 'Please remove bad words' })
  text: string;
}
```

Import `IsNotProfane` only from `@drennae-slova/nestjs`: the decorator from `@drennae-slova/class-validator` doesn't know about the module settings.

**3. Use another filter for one field**, for example for names:

```ts
import { be, createFilter, en, IsNotProfane, ru } from '@drennae-slova/nestjs';

const nameFilter = createFilter({ languages: [ru, be, en], level: 'strong' });

class CreateUserDto {
  @IsNotProfane({ filter: nameFilter })
  lastName: string;
}
```

---

## Service

```ts
import { ProfanityService } from '@drennae-slova/nestjs';

constructor(private readonly profanity: ProfanityService) {}
```

| Method                | What it does                          |
| --------------------- | ------------------------------------- |
| `isProfane(text)`     | Is there a bad word                   |
| `find(text)`          | Matches with positions                |
| `split(text)`         | Text in parts, for highlighting       |
| `censor(text)`        | Hides bad words                       |
| `moderate(text)`      | Full check: rules and AI, if it is on |
| `moderateMany(texts)` | The same for a list                   |

The first four methods use the rules only, even when AI is on.

---

## AI checks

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

DTOs stay the same: `@IsNotProfane()` starts asking the model. The rules run first, so swearing is rejected without a request. Other options are described in [`@drennae-slova/ai`](https://github.com/elPyzi/drennae/tree/main/packages/ai).

An AI check is asynchronous. `ValidationPipe` supports it, `validateSync` doesn't.

### Marking threats without a cloud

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

With this model `@IsNotProfane()` uses the rules only and never blocks a threat. The service marks it:

```ts
const { category } = await this.profanity.moderate(text);
const isThreat = category === 'threat';
```

The model loads at startup. If it can't be loaded, the application doesn't start. You need your own `weights`, the package doesn't include any.

---

## Limitations

- The decorator settings are shared by the whole process. If you run two applications with different settings, the last one wins.
- ES modules only. CommonJS projects need Node.js 20.19 or newer.
- Without `@drennae-slova/ai` installed, TypeScript needs `skipLibCheck: true`. New NestJS projects have it on.

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
