import { TextInput } from 'react-native';
import { makeStyles, useTheme } from '../theme';

export function SearchField({ value, onChangeText }: { value: string; onChangeText: (t: string) => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search currency or country"
      placeholderTextColor={colors.textMuted}
      style={s.input}
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
      returnKeyType="search"
      accessibilityLabel="Search currencies"
      maxLength={40}
    />
  );
}

const useStyles = makeStyles((t) => ({
  input: {
    ...t.type.body, color: t.colors.text, backgroundColor: t.colors.surfaceSunken, borderRadius: t.radius.md,
    paddingHorizontal: t.space[4], minHeight: t.touchTarget, borderWidth: 1, borderColor: t.colors.border,
  },
}));
