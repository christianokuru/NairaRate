import { Text, View } from 'react-native';
import type { RatesErrorCode } from '../services/ratesApi';
import { makeStyles } from '../theme';
import { timeAgo } from '../utils/format';

interface Props {
  updatedAt: string | null;
  now: number;
  refreshing: boolean;
  error: RatesErrorCode | null;
}

const ERROR_TEXT: Record<RatesErrorCode, string> = {
  offline: "You're offline. Showing saved rates.",
  timeout: 'Network is slow. Showing saved rates.',
  'rate-limited': 'Too many refreshes. Try again in a minute.',
  server: "Couldn't reach the rates server. Showing saved rates.",
  invalid: 'Received bad data. Showing saved rates.',
};

export function StatusLine({ updatedAt, now, refreshing, error }: Props) {
  const s = useStyles();
  const text = refreshing ? 'Updating…' : updatedAt ? `Last updated ${timeAgo(updatedAt, now)}` : 'Not updated yet';
  return (
    <View style={s.wrap} accessibilityLiveRegion="polite">
      <Text style={s.updated}>{text}</Text>
      {error && !refreshing && (
        <View style={s.banner}>
          <Text style={s.bannerText}>{ERROR_TEXT[error]}</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: t.space[2] },
  updated: { ...t.type.caption, color: t.colors.textMuted },
  banner: { backgroundColor: t.colors.warningBg, borderRadius: t.radius.md, padding: t.space[3] },
  bannerText: { ...t.type.label, color: t.colors.warningText },
}));
