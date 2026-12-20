import { type ObjectRecord } from '@/object-record/types/ObjectRecord';

export type EmailTemplate = ObjectRecord & {
  name: string;
  subject: string | null;
  body: string | null;
};
