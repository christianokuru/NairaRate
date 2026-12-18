import { CURRENCIES } from '@nairarate/shared';
import { Pressable, Text } from 'react-native';
import { makeStyles } from '../theme';

interface Props {
  code: string;
  /** Omit to render a static (non-pressable) chip, e.g. for NGN. */
  onPress?: () => void;
  showCaret?: boolean;
  selected?: boolean;
}

export function CurrencyChip({ code, onPress, showCaret = false, selected = false }: Props) {
  const s = useStyles();
  const meta = CURRENCIES.get(code);
  const flag = meta?.flag ?? '🏳️';
  const name = meta?.name ?? code;
  const label = !onPress ? name : showCaret ? `${name}, change currency` : `Convert ${name}`;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [s.chip, selected && s.selected, pressed && s.pressed]}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={4}
    >
      <Text style={s.flag}>{flag}</Text>
      <Text style={s.code}>{code}</Text>
      {showCaret && <Text style={s.caret}>▾</Text>}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: t.space[2], minHeight: 40,
    paddingHorizontal: t.space[3], borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceSunken, borderWidth: 1, borderColor: t.colors.border,
  },
  selected: { borderColor: t.colors.accent, backgroundColor: t.colors.accentSoft },
  pressed: { opacity: 0.7 },
  flag: { fontSize: 18 },
  code: { ...t.type.bodyStrong, color: t.colors.text },
  caret: { ...t.type.caption, color: t.colors.textMuted },
}));
