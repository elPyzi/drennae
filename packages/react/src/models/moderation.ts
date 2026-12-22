import type { Filter, ModerationResult } from '@drennae-slova/core';

export type AiCheckOn = 'blur' | 'pause' | 'manual';

export type AiErrorPolicy = 'allow' | 'block' | 'native';

export type AiRequest = (
  text: string,
  options: { signal: AbortSignal },
) => Promise<ModerationResult>;

export type AiRequestConfig = {
  api: string;
  minLength?: number;
  onError?: AiErrorPolicy;
  headers?: Record<string, string>;
  request?: AiRequest;
};

export type AiConfig = AiRequestConfig & {
  checkOn?: AiCheckOn;
  pauseMs?: number;
};

export type NativeModeration = {
  mode?: 'native';
  ai?: never;
  filter?: Filter;
};

export type AiModeration<TConfig extends AiRequestConfig = AiRequestConfig> = {
  mode: 'ai' | 'hybrid';
  ai: TConfig;
  filter?: Filter;
};

export type ModerationConfig = NativeModeration | AiModeration;
