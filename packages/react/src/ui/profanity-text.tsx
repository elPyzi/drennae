import type { ReactElement, ReactNode } from 'react';
import { Fragment } from 'react';

import type { Match } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import { DEFAULT_CENSORED_LABEL } from '../constants/index.js';
import type { ProfanityTextProps } from '../models/index.js';

export const ProfanityText = ({
  text,
  filter = defaultFilter,
  renderMatch,
  mode = 'censor',
  className,
  style,
  censoredLabel = DEFAULT_CENSORED_LABEL,
}: ProfanityTextProps): ReactElement => {
  const isCensored = mode === 'censor';
  const censorProps = isCensored
    ? { role: 'img', 'aria-label': censoredLabel }
    : {};

  const renderSpan = (match: Match): ReactNode => (
    <span
      className={className}
      style={style}
      data-profanity={match.level}
      {...censorProps}
    >
      {isCensored ? match.censored : match.word}
    </span>
  );

  const toNode = renderMatch ?? renderSpan;

  return (
    <>
      {filter
        .split(text)
        .map(({ text: part, match }) =>
          match === undefined ? (
            part
          ) : (
            <Fragment key={match.start}>{toNode(match)}</Fragment>
          ),
        )}
    </>
  );
};
