import { describe, expect, it } from 'vitest';
import { buildQuoteRecipient, buildQuoteSalutation } from '../quote-recipient';

const contact = (
  firstName: string,
  lastName: string,
  salutation?: string | null,
  title?: string | null,
) => ({ name: { firstName, lastName }, salutation, title });

describe('buildQuoteSalutation', () => {
  it.each([
    [contact('Anna', 'Müller', 'MRS', 'Dr.'), 'Sehr geehrte Frau Dr. Müller,'],
    [
      contact('Max', 'Weber', 'MR', 'Prof. Dr.'),
      'Sehr geehrter Herr Prof. Dr. Weber,',
    ],
    [contact('Max', 'Weber', 'MR'), 'Sehr geehrter Herr Weber,'],
    [contact('Max', 'Weber', 'MR', ' '), 'Sehr geehrter Herr Weber,'],
    [
      contact('Anna', 'Dr. Müller', 'MRS', 'Dr.'),
      'Sehr geehrte Frau Dr. Müller,',
    ],
    [
      contact('Eva', 'Drechsler', 'MRS', 'Dr'),
      'Sehr geehrte Frau Dr Drechsler,',
    ],
    [contact('Kim', 'Berg', 'DIVERSE', 'Dr.'), 'Guten Tag Dr. Kim Berg,'],
    [contact('Anna', 'Müller', null), 'Guten Tag Anna Müller,'],
    [contact('Anna', '', 'MRS'), 'Guten Tag Anna,'],
    [contact('', '', 'MRS', 'Dr.'), 'Sehr geehrte Damen und Herren,'],
    [undefined, 'Sehr geehrte Damen und Herren,'],
  ])('greets %j', (person, expected) => {
    expect(buildQuoteSalutation(person)).toBe(expected);
  });
});

describe('buildQuoteRecipient', () => {
  it('prints the title in front of the name', () => {
    expect(
      buildQuoteRecipient(
        { name: 'Praxis am Markt' },
        contact('Anna', 'Müller', 'MRS', 'Dr.'),
      ),
    ).toBe('Praxis am Markt\nDr. Anna Müller');
  });

  it.each(['Anna Müller', 'Dr. Anna Müller'])(
    'names a practice called %s once',
    (name) => {
      expect(
        buildQuoteRecipient({ name }, contact('Anna', 'Müller', 'MRS', 'Dr.')),
      ).toBe(name);
    },
  );
});
