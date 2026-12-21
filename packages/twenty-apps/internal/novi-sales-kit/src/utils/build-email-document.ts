import { splitTextLinks } from './email-tracking';

const EMAIL_DOCUMENT_SCHEMA_VERSION = 1;

export type EmailFooterLink = {
  text: string;
  linkText: string;
  href: string;
};

export type EmailDocumentOptions = {
  footerLinks?: EmailFooterLink[];
  linkHref?: (url: string) => string;
  pixelSrc?: string;
};

const linkText = (text: string, href: string) => ({
  type: 'text',
  text,
  marks: [{ type: 'link', attrs: { href } }],
});

const textParagraph = (line: string, linkHref: (url: string) => string) =>
  line.length === 0
    ? { type: 'paragraph' }
    : {
        type: 'paragraph',
        content: splitTextLinks(line).map((part) =>
          part.href
            ? linkText(part.text, linkHref(part.href))
            : { type: 'text', text: part.text },
        ),
      };

const footerParagraph = (footerLink: EmailFooterLink) => ({
  type: 'paragraph',
  content: [
    { type: 'text', text: `${footerLink.text} ` },
    linkText(footerLink.linkText, footerLink.href),
  ],
});

// The email step takes a serialized editor document, not plain text.
export const buildEmailDocument = (
  text: string,
  {
    footerLinks = [],
    linkHref = (url) => url,
    pixelSrc,
  }: EmailDocumentOptions = {},
): string =>
  JSON.stringify({
    type: 'doc',
    attrs: { schemaVersion: EMAIL_DOCUMENT_SCHEMA_VERSION },
    content: [
      ...text.split(/\r?\n/).map((line) => textParagraph(line, linkHref)),
      ...(footerLinks.length > 0
        ? [{ type: 'paragraph' }, ...footerLinks.map(footerParagraph)]
        : []),
      ...(pixelSrc
        ? [{ type: 'image', attrs: { src: pixelSrc, alt: '', width: 1 } }]
        : []),
    ],
  });
