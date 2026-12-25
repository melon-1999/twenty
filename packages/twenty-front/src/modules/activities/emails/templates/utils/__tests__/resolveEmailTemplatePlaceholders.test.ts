import { resolveEmailTemplatePlaceholders } from '@/activities/emails/templates/utils/resolveEmailTemplatePlaceholders';

describe('resolveEmailTemplatePlaceholders', () => {
  it('should replace known placeholders, with or without inner spaces', () => {
    expect(
      resolveEmailTemplatePlaceholders(
        'Hallo {{firstName}} {{ lastName }}, Angebot für {{companyName}}',
        { firstName: 'Erika', lastName: 'Muster', companyName: 'Testbau GmbH' },
      ),
    ).toBe('Hallo Erika Muster, Angebot für Testbau GmbH');
  });

  it('should remove placeholders that have no value', () => {
    expect(
      resolveEmailTemplatePlaceholders('Hallo {{firstName}}{{unknown}}!', {}),
    ).toBe('Hallo !');
  });

  it('should remove placeholders named after built-in object properties', () => {
    expect(
      resolveEmailTemplatePlaceholders(
        'Hallo {{constructor}}{{toString}}{{firstName}}!',
        { firstName: 'Erika' },
      ),
    ).toBe('Hallo Erika!');
  });

  it('should leave text without placeholders untouched', () => {
    expect(resolveEmailTemplatePlaceholders('Kein { Platzhalter }', {})).toBe(
      'Kein { Platzhalter }',
    );
  });
});
