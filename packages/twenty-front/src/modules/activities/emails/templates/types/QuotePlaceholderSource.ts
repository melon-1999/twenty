import { type FieldCurrencyValue } from '@/object-record/record-field/ui/types/FieldMetadata';

export type QuotePlaceholderSource = {
  name?: string | null;
  deliveryTime?: string | null;
  validUntil?: string | null;
  netTotal?: FieldCurrencyValue | null;
  grossTotal?: FieldCurrencyValue | null;
};
