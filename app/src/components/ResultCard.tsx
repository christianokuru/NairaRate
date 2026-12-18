import { Pressable, Text, View } from 'react-native';
import { makeStyles } from '../theme';
import type { ConversionView } from '../utils/conversion';
import { formatMoney, formatRate } from '../utils/format';
import { Badge } from './Badge';
import { CurrencyChip } from './CurrencyChip';

interface Props {
  view: ConversionView;
  currency: string;
  onPressCurrency?: () => void;
  onSwitchToBlack: () => void;
}

const UNAVAILABLE: Record<NonNullable<ConversionView['unavailable']>, string> = {
  'no-rates': 'No rates yet. Pull down to refresh.',
  'no-official': 'CBN does not publish an official rate for this currency.',
  'no-black': 'No parallel market rate available right now.',
};

export function ResultCard({ view, currency, onPressCurrency, onSwitchToBlack }: Props) {
  const s = useStyles();
  const display = view.unavailable || view.result === null ? '—' : formatMoney(view.result, view.toCode);

  return (
    <View style={s.card}>
      <View style={s.row}>
        <Text style={s.label}>You get</Text>
        <CurrencyChip code={view.toCode} {...(onPressCurrency ? { onPress: onPressCurrency, showCaret: true } : {})} />
      </View>
      <Text
        style={[s.result, display.length > 14 && s.resultLong]}
        numberOfLines={1}
        adjustsFontSizeToFit
        selectable
        accessibilityLiveRegion="polite"
      >
        {display}
      </Text>

      {(view.estimate || view.stale) && (
        <View style={s.badges}>
          {view.estimate && <Badge kind="estimate" />}
          {view.stale && <Badge kind="stale" />}
        </View>
      )}

      <View style={s.divider} />

      {view.unavailable ? (
        <View style={s.notice}>
          <Text style={s.noticeText}>{UNAVAILABLE[view.unavailable]}</Text>
          {view.unavailable === 'no-official' && (
            <Pressable onPress={onSwitchToBlack} accessibilityRole="button" hitSlop={8}>
              <Text style={s.link}>See black market rate →</Text>
            </Pressable>
          )}
        </View>
      ) : view.buy !== null && view.sell !== null ? (
        <View style={s.quotes}>
          <Quote label="Buy" hint="Dealer buys from you" value={view.buy} active={view.side === 'buy'} currency={currency} />
          <Quote label="Sell" hint="Dealer sells to you" value={view.sell} active={view.side === 'sell'} currency={currency} />
        </View>
      ) : (
        view.rateUsed !== null && (
          <Text style={s.rateLine}>
            1 {currency} = {formatRate(view.rateUsed)} <Text style={s.muted}>· CBN official</Text>
          </Text>
        )
      )}
    </View>
  );
}

function Quote({ label, hint, value, active, currency }: { label: string; hint: string; value: number; active: boolean; currency: string }) {
  const s = useStyles();
  return (
    <View style={[s.quote, active && s.quoteActive]} accessible accessibilityLabel={`${label} ${formatRate(value)} per ${currency}. ${hint}`}>
      <Text style={[s.quoteLabel, active && s.quoteLabelActive]}>{label}</Text>
      <Text style={s.quoteValue}>{formatRate(value)}</Text>
      <Text style={s.muted}>{hint}</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.colors.surface, borderRadius: t.radius.lg, padding: t.space[4], gap: t.space[2],
    borderWidth: 1, borderColor: t.colors.border, ...t.elevation.sm,
  },
  label: { ...t.type.overline, color: t.colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space[3] },
  result: { ...t.type.amount, color: t.colors.accentText },
  resultLong: { ...t.type.title, fontVariant: ['tabular-nums'] },
  badges: { flexDirection: 'row', gap: t.space[2] },
  divider: { height: 1, backgroundColor: t.colors.border, marginVertical: t.space[1] },
  notice: { gap: t.space[2] },
  noticeText: { ...t.type.label, color: t.colors.textSecondary },
  link: { ...t.type.label, color: t.colors.accentText, fontWeight: '600' },
  quotes: { flexDirection: 'row', gap: t.space[3] },
  quote: { flex: 1, padding: t.space[3], borderRadius: t.radius.md, backgroundColor: t.colors.surfaceSunken, gap: 2, borderWidth: 1, borderColor: 'transparent' },
  quoteActive: { borderColor: t.colors.accent, backgroundColor: t.colors.accentSoft },
  quoteLabel: { ...t.type.overline, color: t.colors.textMuted },
  quoteLabelActive: { color: t.colors.accentText },
  quoteValue: { ...t.type.heading, color: t.colors.text, fontVariant: ['tabular-nums'] },
  rateLine: { ...t.type.label, color: t.colors.text },
  muted: { ...t.type.caption, color: t.colors.textMuted },
}));
