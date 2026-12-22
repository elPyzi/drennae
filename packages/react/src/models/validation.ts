import type { AiModeration, NativeModeration } from './moderation.js';

export type ValidateNativeOptions = NativeModeration & { message: string };

export type ValidateAiOptions = AiModeration & { message: string };

export type ValidatedText = string | null | undefined;
