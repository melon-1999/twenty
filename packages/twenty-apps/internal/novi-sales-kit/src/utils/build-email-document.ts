const EMAIL_DOCUMENT_SCHEMA_VERSION = 1;

export type EmailFooterLink = {
  text: string;
  linkText: string;
  href: string;
};

const textParagraph = (line: string) =>
  line.length === 0
    ? { type: 'paragraph' }
    : { type: 'paragraph', content: [{ type: 'text', text: line }] };

// The email step takes a serialized editor document, not plain text.
export const buildEmailDocument = (
  text: string,
  footerLink?: EmailFooterLink,
): string =>
  JSON.stringify({
    type: 'doc',
    attrs: { schemaVersion: EMAIL_DOCUMENT_SCHEMA_VERSION },
    content: [
      ...text.split(/\r?\n/).map(textParagraph),
      ...(footerLink
        ? [
            { type: 'paragraph' },
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: `${footerLink.text} ` },
                {
                  type: 'text',
                  text: footerLink.linkText,
                  marks: [{ type: 'link', attrs: { href: footerLink.href } }],
                },
              ],
            },
          ]
        : []),
    ],
  });
