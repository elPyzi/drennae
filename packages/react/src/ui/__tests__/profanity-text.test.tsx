import { describe, expect, test } from 'bun:test';
import { renderToString } from 'react-dom/server';

import { ProfanityText } from '../../index.js';

const TEXT = 'Ты сyка, понял';

const toHtml = (element: React.ReactElement): string =>
  renderToString(element).replaceAll('<!-- -->', '');

describe('ProfanityText', () => {
  test('скрывает слово и подписывает его для скринридера', () => {
    expect(
      toHtml(
        <ProfanityText
          text={TEXT}
          className="bad"
          style={{ color: 'red' }}
        />,
      ),
    ).toBe(
      'Ты <span class="bad" style="color:red" data-profanity="strong" role="img" aria-label="скрытое слово">****</span>, понял',
    );
  });

  test('меняет подпись', () => {
    expect(
      toHtml(
        <ProfanityText
          text={TEXT}
          censoredLabel="мат"
        />,
      ),
    ).toContain('aria-label="мат"');
  });

  test('подсвечивает исходное слово', () => {
    expect(
      toHtml(
        <ProfanityText
          text={TEXT}
          mode="highlight"
        />,
      ),
    ).toBe('Ты <span data-profanity="strong">сyка</span>, понял');
  });

  test('рисует слово через renderMatch', () => {
    expect(
      toHtml(
        <ProfanityText
          text={TEXT}
          renderMatch={({ word }) => <mark>{word.length}</mark>}
        />,
      ),
    ).toBe('Ты <mark>4</mark>, понял');
  });

  test('не добавляет теги к чистому тексту', () => {
    expect(toHtml(<ProfanityText text="Всё хорошо" />)).toBe('Всё хорошо');
    expect(toHtml(<ProfanityText text="" />)).toBe('');
  });
});
