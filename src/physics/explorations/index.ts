import { electromagnetism } from './electromagnetism.ts';
import { mechanics } from './mechanics.ts';
import type { Experiment } from './model.ts';
import { modern } from './modern.ts';
import { waves } from './waves.ts';

export const experiments: Record<string, Experiment> = {
  ...mechanics,
  ...electromagnetism,
  ...waves,
  ...modern,
};
