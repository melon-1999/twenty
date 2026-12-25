import { createHash } from 'node:crypto';

// The same parts always give the same id, so repeating a write that already
// went through hits the existing record instead of adding a second one.
export const buildStableUuid = (...parts: string[]): string => {
  const hash = createHash('sha256').update(parts.join(':')).digest('hex');

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `5${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
};
