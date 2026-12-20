const EMAIL_DOCUMENT_SCHEMA_VERSION = 1;

// The email step takes a serialized editor document, not plain text.
export const buildEmailDocument = (text: string): string =>
  JSON.stringify({
    type: 'doc',
    attrs: { schemaVersion: EMAIL_DOCUMENT_SCHEMA_VERSION },
    content: text.split(/\r?\n/).map((line) =>
      line.length === 0
        ? { type: 'paragraph' }
        : { type: 'paragraph', content: [{ type: 'text', text: line }] },
    ),
  });
