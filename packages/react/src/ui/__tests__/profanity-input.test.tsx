import '../../__tests__/register-dom.js';
import { MantineProvider, TextInput } from '@mantine/core';
import { act, render, waitFor } from '@testing-library/react';
import { describe, expect, mock, spyOn, test } from 'bun:test';
import type { ComponentPropsWithRef } from 'react';
import {
  createRef,
  StrictMode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { renderToString } from 'react-dom/server';
import { useForm } from 'react-hook-form';

import type { Match } from '@drennae-slova/core';

import {
  createUser,
  eraseField,
  getPage,
  setupDom,
} from '../../__tests__/setup.js';
import {
  ProfanityInput,
  ProfanityTextarea,
  validateProfanity,
} from '../../index.js';

setupDom();

const MESSAGE = 'Уберите нецензурные слова';

const getInput = (): HTMLInputElement =>
  getPage().getByRole<HTMLInputElement>('textbox');

describe('нативное поле', () => {
  test('помечает мат и снимает пометку после правки', async () => {
    const user = createUser();
    const onProfanity = mock<(matches: Match[]) => void>();

    render(
      <ProfanityInput
        name="nick"
        placeholder="Ник"
        onProfanity={onProfanity}
      />,
    );

    const input = getInput();

    expect(input.name).toBe('nick');
    expect(input.placeholder).toBe('Ник');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    await user.type(input, 'сyка ты');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.dataset['profane']).toBe('true');
    expect(onProfanity).toHaveBeenCalledTimes(1);
    expect(onProfanity.mock.calls[0]?.[0]).toHaveLength(1);

    await eraseField(user, input);

    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('data-profane')).toBe(false);
    expect(onProfanity).toHaveBeenCalledTimes(2);
    expect(onProfanity).toHaveBeenLastCalledWith([]);
  });

  test('не перерисовывает поле на каждую букву', async () => {
    const user = createUser();
    const onRender = mock(() => undefined);
    const Field = (props: ComponentPropsWithRef<'input'>) => {
      onRender();

      return <input {...props} />;
    };

    render(
      <ProfanityInput>
        <Field />
      </ProfanityInput>,
    );
    onRender.mockClear();

    await user.type(getInput(), 'привет сyка ты');

    expect(onRender).toHaveBeenCalledTimes(1);
  });

  test('checkOn blur ждёт потери фокуса', async () => {
    const user = createUser();

    render(<ProfanityTextarea checkOn="blur" />);

    const input = getInput();

    expect(input.tagName).toBe('TEXTAREA');
    await user.type(input, 'сyка');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    await user.tab();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await eraseField(user, input);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  test('checkOn blur ждёт потери фокуса и с useState', async () => {
    const user = createUser();
    const Form = () => {
      const [value, setValue] = useState('');

      return (
        <ProfanityInput
          checkOn="blur"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    };

    render(<Form />);
    await user.type(getInput(), 'сyка');
    expect(getInput().hasAttribute('aria-invalid')).toBe(false);

    await user.tab();
    expect(getInput().getAttribute('aria-invalid')).toBe('true');
  });

  test('не трогает свой aria-invalid', async () => {
    const user = createUser();

    render(<ProfanityInput aria-invalid="false" />);
    expect(getInput().getAttribute('aria-invalid')).toBe('false');

    await user.type(getInput(), 'сyка');
    expect(getInput().getAttribute('aria-invalid')).toBe('true');

    await eraseField(user, getInput());
    expect(getInput().getAttribute('aria-invalid')).toBe('false');
  });

  test('проверяет начальное значение в StrictMode один раз', () => {
    const onProfanity = mock(() => undefined);

    render(
      <StrictMode>
        <ProfanityInput
          defaultValue="сyка"
          onProfanity={onProfanity}
        />
      </StrictMode>,
    );

    expect(getInput().getAttribute('aria-invalid')).toBe('true');
    expect(onProfanity).toHaveBeenCalledTimes(1);
  });

  test('рендерится на сервере', () => {
    expect(renderToString(<ProfanityInput name="nick" />)).toBe(
      '<input name="nick"/>',
    );
  });
});

describe('обычная форма', () => {
  test('message блокирует отправку, reset снимает ошибку', async () => {
    const user = createUser();

    render(
      <form>
        <ProfanityInput
          name="text"
          defaultValue=""
          message={MESSAGE}
        />
        <button type="reset">Сбросить</button>
      </form>,
    );

    const input = getInput();

    expect(input.checkValidity()).toBe(true);
    await user.type(input, 'сyка');
    expect(input.validationMessage).toBe(MESSAGE);
    expect(input.form?.checkValidity()).toBe(false);

    await user.click(getPage().getByRole('button'));

    await waitFor(() => expect(input.validationMessage).toBe(''));
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  test('программный reset возвращает ошибку начального значения', async () => {
    const user = createUser();

    render(
      <form>
        <ProfanityInput
          defaultValue="сyка"
          message={MESSAGE}
        />
      </form>,
    );

    const input = getInput();

    await eraseField(user, input);
    expect(input.validationMessage).toBe('');

    act(() => input.form?.reset());

    await waitFor(() => expect(input.validationMessage).toBe(MESSAGE));
  });
});

describe('useState', () => {
  test('видит ввод и значение от родителя', async () => {
    const user = createUser();
    const Form = () => {
      const [value, setValue] = useState('');

      return (
        <>
          <ProfanityInput
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <button onClick={() => setValue('')}>Очистить</button>
          <button onClick={() => setValue('Ты сyка')}>Вставить</button>
        </>
      );
    };

    render(<Form />);

    const input = getInput();

    await user.type(input, 'сyка');
    expect(input.value).toBe('сyка');
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await user.click(getPage().getByText('Очистить'));
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    await user.click(getPage().getByText('Вставить'));
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('react-hook-form', () => {
  test('register работает без Controller', async () => {
    const user = createUser();
    const onSubmit = mock<(values: { text: string }) => void>();
    const Form = () => {
      const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
      } = useForm({ defaultValues: { text: 'Привет' } });

      return (
        <form
          onSubmit={(event) => {
            void handleSubmit((values) => onSubmit(values))(event);
          }}
        >
          <ProfanityInput
            {...register('text', {
              validate: validateProfanity({ message: MESSAGE }),
            })}
          />
          <p>{errors.text?.message}</p>
          <button type="submit">Отправить</button>
          <button
            type="button"
            onClick={() => reset()}
          >
            Сбросить
          </button>
        </form>
      );
    };

    render(<Form />);

    const input = getInput();

    expect(input.value).toBe('Привет');
    await user.type(input, ' сyка');
    await user.click(getPage().getByText('Отправить'));

    expect(await getPage().findByText(MESSAGE)).toBeTruthy();
    expect(document.activeElement).toBe(input);
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(getPage().getByText('Сбросить'));

    await waitFor(() => expect(getPage().queryByText(MESSAGE)).toBeNull());
    expect(getInput().value).toBe('Привет');
    await waitFor(() =>
      expect(getInput().hasAttribute('aria-invalid')).toBe(false),
    );

    await user.click(getPage().getByText('Отправить'));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ text: 'Привет' });
  });
});

describe('свой элемент', () => {
  test.each(['children', 'render'])(
    'объединяет пропсы через %s',
    async (way) => {
      const user = createUser();
      const errorSpy = spyOn(console, 'error');
      const outerRef = createRef<HTMLInputElement>();
      const innerRef = createRef<HTMLInputElement>();
      const onOuterChange = mock(() => undefined);
      const onInnerChange = mock(() => undefined);
      const element = (
        <input
          ref={innerRef}
          className="inner"
          style={{ color: 'red' }}
          placeholder="Внутри"
          onChange={onInnerChange}
        />
      );
      const props = {
        ref: outerRef,
        className: 'outer',
        style: { color: 'blue', margin: 1 },
        placeholder: 'Снаружи',
        title: 'Ник',
        onChange: onOuterChange,
      };

      render(
        way === 'render' ? (
          <ProfanityInput
            {...props}
            render={element}
          />
        ) : (
          <ProfanityInput {...props}>{element}</ProfanityInput>
        ),
      );

      const input = getInput();

      expect(outerRef.current).toBe(input);
      expect(innerRef.current).toBe(input);
      expect(input.className).toBe('outer inner');
      expect(input.style.color).toBe('red');
      expect(input.style.margin).toBe('1px');
      expect(input.placeholder).toBe('Внутри');
      expect(input.title).toBe('Ник');

      await user.type(input, 'сyка');

      expect(onOuterChange).toHaveBeenCalledTimes(4);
      expect(onInnerChange).toHaveBeenCalledTimes(4);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(errorSpy).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    },
  );

  test('находит поле, если ref указывает на обёртку', async () => {
    const user = createUser();
    const Wrapped = ({ ref, ...props }: ComponentPropsWithRef<'input'>) => {
      const root = useRef<HTMLDivElement>(null);

      useImperativeHandle<unknown, unknown>(ref, () => ({
        nativeElement: root.current,
      }));

      return (
        <div ref={root}>
          <input {...props} />
        </div>
      );
    };
    const RootRef = ({ ref, ...props }: ComponentPropsWithRef<'div'>) => (
      <div
        ref={ref}
        {...props}
      >
        <input />
      </div>
    );

    render(
      <>
        <ProfanityInput render={<Wrapped />} />
        <ProfanityInput render={<RootRef />} />
      </>,
    );

    for (const input of getPage().getAllByRole<HTMLInputElement>('textbox')) {
      await user.type(input, 'сyка');
      expect(input.getAttribute('aria-invalid')).toBe('true');

      await eraseField(user, input);
      expect(input.hasAttribute('aria-invalid')).toBe(false);
    }
  });

  test('вызывает очистку из ref', () => {
    const cleanup = mock(() => undefined);
    const withCleanup = mock<(node: HTMLInputElement | null) => () => void>(
      () => cleanup,
    );
    const plain = mock<(node: HTMLInputElement | null) => void>();
    const { unmount } = render(
      <ProfanityInput ref={withCleanup}>
        <input ref={plain} />
      </ProfanityInput>,
    );

    unmount();

    expect(withCleanup).toHaveBeenCalledTimes(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(plain).toHaveBeenCalledTimes(2);
    expect(plain).toHaveBeenLastCalledWith(null);
  });

  test('отклоняет текст и несколько элементов', () => {
    const errorSpy = spyOn(console, 'error').mockImplementation(
      () => undefined,
    );
    const several: object = { children: [<i key="1" />, <i key="2" />] };
    const plainText: object = { children: 'текст' };

    expect(() => render(<ProfanityInput {...several} />)).toThrow(TypeError);
    expect(() => render(<ProfanityInput {...plainText} />)).toThrow(
      'ProfanityInput: pass exactly one React element',
    );
    errorSpy.mockRestore();
  });
});

describe('Mantine', () => {
  test('TextInput получает ref, aria-invalid и оба onChange', async () => {
    const user = createUser();
    const ref = createRef<HTMLInputElement>();
    const onOuterChange = mock(() => undefined);
    const onInnerChange = mock(() => undefined);

    render(
      <MantineProvider>
        <ProfanityInput
          ref={ref}
          onChange={onOuterChange}
        >
          <TextInput
            label="Ник"
            onChange={onInnerChange}
          />
        </ProfanityInput>
      </MantineProvider>,
    );

    const input = getPage().getByLabelText<HTMLInputElement>('Ник');

    expect(ref.current === input).toBe(true);
    await user.type(input, 'сyка');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.dataset['profane']).toBe('true');
    expect(onOuterChange).toHaveBeenCalledTimes(4);
    expect(onInnerChange).toHaveBeenCalledTimes(4);

    await eraseField(user, input);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  test('собственная ошибка TextInput остаётся после правки', async () => {
    const user = createUser();
    const toView = (error?: string) => (
      <MantineProvider>
        <ProfanityInput
          render={
            <TextInput
              label="Ник"
              error={error}
            />
          }
        />
      </MantineProvider>
    );
    const { rerender } = render(toView());
    const input = getPage().getByLabelText<HTMLInputElement>('Ник');

    await user.type(input, 'сyка');
    rerender(toView('Ник занят'));
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await eraseField(user, input);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await user.type(input, 'сyка');
    rerender(toView());
    await waitFor(() =>
      expect(input.getAttribute('aria-invalid')).toBe('true'),
    );

    await eraseField(user, input);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
});
