import { type RecordClient } from './record-client';

export type PinnedNote = { id: string; title: string; snippet: string };

type NoteNode = {
  id?: string;
  title?: string | null;
  isPinned?: boolean | null;
  bodyV2?: { markdown?: string | null } | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const SNIPPET_LENGTH = 140;

// Returns whether the note is pinned afterwards.
export const toggleNotePin = async (
  client: RecordClient,
  noteId: string,
): Promise<boolean> => {
  const result = await client.query({
    note: { __args: { filter: { id: { eq: noteId } } }, id: true, isPinned: true },
  });
  const isPinned = !(result.note as NoteNode | null | undefined)?.isPinned;

  await client.mutation({
    updateNote: { __args: { id: noteId, data: { isPinned } }, id: true },
  });

  return isPinned;
};

export const toPinnedNotes = (notes: (NoteNode | null | undefined)[]): PinnedNote[] =>
  notes.flatMap((note) =>
    note?.id && note.isPinned
      ? [
          {
            id: note.id,
            title: note.title?.trim() || '',
            snippet: (note.bodyV2?.markdown ?? '')
              .replace(/[#*_>`\[\]]/g, '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, SNIPPET_LENGTH),
          },
        ]
      : [],
  );

export const fetchPinnedNotes = async (
  client: RecordClient,
  opportunityId: string,
): Promise<PinnedNote[]> => {
  const result = await client.query({
    noteTargets: {
      __args: { filter: { targetOpportunityId: { eq: opportunityId } }, first: 200 },
      edges: {
        node: { note: { id: true, title: true, isPinned: true, bodyV2: { markdown: true } } },
      },
    },
  });

  return toPinnedNotes(
    ((result.noteTargets as Connection<{ note?: NoteNode | null }>)?.edges ?? []).map(
      ({ node }) => node.note,
    ),
  );
};
