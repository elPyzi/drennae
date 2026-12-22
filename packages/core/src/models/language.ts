export type ProfanityLevel = 'strong' | 'mild';

export type Root = {
  root: string;
  level: ProfanityLevel;
  endings?: readonly string[];
  prefixes?: readonly string[];
};

export type Language<TCode extends string = string> = {
  code: TCode;
  prefixes: readonly string[];
  roots: readonly Root[];
  exceptions: readonly string[];
  letterVariants?: Record<string, string>;
  similarChars: Record<string, string>;
  translit?: Record<string, string>;
};
