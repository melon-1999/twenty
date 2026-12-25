import { type RecordsState } from './use-records';
import { buildTruncationMessage } from './widget-messages';
import { type WidgetPalette } from './widget-palette';

type TruncationNoticeProps = {
  kind: Parameters<typeof buildTruncationMessage>[0]['kind'];
  locale: string;
  palette: WidgetPalette;
  state: Extract<RecordsState<unknown>, { status: 'loaded' }>;
};

export const TruncationNotice = ({
  kind,
  locale,
  palette,
  state,
}: TruncationNoticeProps) =>
  state.isTruncated ? (
    <div
      role="status"
      style={{
        border: `1px solid ${palette.warning}`,
        borderRadius: 4,
        color: palette.warning,
        fontSize: 12,
        padding: '4px 8px',
      }}
    >
      {buildTruncationMessage({
        locale,
        kind,
        loadedCount: state.records.length,
      })}
    </div>
  ) : null;
