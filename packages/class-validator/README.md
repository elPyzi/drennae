# @drennae-slova/class-validator

English · [Русский](https://github.com/elPyzi/drennae/blob/main/packages/class-validator/README.ru.md)

**`@IsNotProfane()` decorator for class-validator.** Rejects text with swearing in Russian, Belarusian and English.

```bash
npm install @drennae-slova/class-validator class-validator
```

> Using NestJS? Install [`@drennae-slova/nestjs`](https://github.com/elPyzi/drennae/tree/main/packages/nestjs) instead. Its decorator takes the settings from the module.

---

## Quick start

```ts
import { IsString, MaxLength } from 'class-validator';

import { IsNotProfane } from '@drennae-slova/class-validator';

class CreateReviewDto {
  @IsString()
  @MaxLength(500)
  @IsNotProfane({ message: 'Please remove bad words' })
  text: string;
}
```

The rule name in the error is `isNotProfane`. Always add `@MaxLength`: a long text takes longer to check.

---

## Options

Takes the usual class-validator options (`message`, `each`, `groups`, `always`, `context`) and one of these:

| Option      | What it does                                                     |
| ----------- | ---------------------------------------------------------------- |
| `filter`    | Your filter from `createFilter` in `@drennae-slova/core`         |
| `moderator` | Check through `@drennae-slova/ai`. The rule becomes asynchronous |

With `moderator` call `validate`, not `validateSync`: the synchronous version skips asynchronous rules.

---

## Related packages

All packages live in one repository: **https://github.com/elPyzi/drennae**

## License

MIT
