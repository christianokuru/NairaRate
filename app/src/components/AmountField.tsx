import { Text, TextInput, View } from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { groupAmountInput } from '../utils/amountInput';
import { CurrencyChip } from './CurrencyChip';

interface Props {
  code: string;
  value: string;
  onChangeText: (text: string) => void;
  onPressCurrency?: () => void;
}

export function AmountField({ code, value, onChangeText, onPressCurrency }: Props) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <View style={s.card}>
      <View style={s.row}>
        <Text style={s.label}>You have</Text>
        <CurrencyChip code={code} {...(onPressCurrency ? { onPress: onPressCurrency, showCaret: true } : {})} />
      </View>
      <TextInput
        value={groupAmountInput(value)}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        inputMode="decimal"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={s.input}
        selectionColor={colors.accent}
        maxLength={20}
        accessibilityLabel={`Amount in ${code}`}
        returnKeyType="done"
      />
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
  input: { ...t.type.amount, width: '100%', minWidth: 0, color: t.colors.text, paddingVertical: t.space[1] },
}));
