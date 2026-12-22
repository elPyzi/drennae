import type { DetectConfig } from '../models/index.js';

export const DEFAULT_DETECT: Required<DetectConfig> = {
  similarChars: true,
  translit: true,
  spaced: true,
  masked: true,
  repeated: true,
};
