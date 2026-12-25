import { describe, expect, it } from 'vitest';
import { resolvePlaceholders } from '../resolve-placeholders';

describe('resolvePlaceholders', () => {
  it('should fill in known values and drop unknown ones', () => {
    expect(
      resolvePlaceholders('Hallo {{ firstName }}{{lastName}}{{other}}!', {
        firstName: 'Anna',
        lastName: null,
      }),
    ).toBe('Hallo Anna!');
  });

  it('should not resolve names every object inherits', () => {
    expect(
      resolvePlaceholders('{{constructor}}{{toString}}{{valueOf}}', {}),
    ).toBe('');
  });
});
