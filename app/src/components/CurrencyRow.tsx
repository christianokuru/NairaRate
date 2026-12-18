import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { makeStyles } from '../theme';
import type { PickerItem } from '../utils/currencySearch';

interface Props {
  item: PickerItem;
  selected: boolean;
  favourite: boolean;
  onSelect: (code: string) => void;
  onToggleFavourite: (code: string) => void;
}

export const CurrencyRow = memo(function CurrencyRow({ item, selected, favourite, onSelect, onToggleFavourite }: Props) {
  const s = useStyles();
  return (
    <View style={s.row}>
      <Pressable
        onPress={() => onSelect(item.code)}
        style={({ pressed }) => [s.main, pressed && s.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${item.code}`}
        accessibilityState={{ selected }}
      >
        <Text style={s.flag}>{item.flag}</Text>
        <View style={s.texts}>
          <Text style={s.code}>{item.code}</Text>
          <Text style={s.name} numberOfLines={1}>{item.name}</Text>
        </View>
        {selected && <Text style={s.check}>✓</Text>}
      </Pressable>
      <Pressable
        onPress={() => onToggleFavourite(item.code)}
        style={s.star}
        accessibilityRole="button"
        accessibilityLabel={favourite ? `Unpin ${item.code}` : `Pin ${item.code} to favourites`}
        hitSlop={4}
      >
        <Text style={[s.starIcon, favourite && s.starOn]}>{favourite ? '★' : '☆'}</Text>
      </Pressable>
    </View>
  );
});

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.colors.border },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.space[3], minHeight: 56, paddingHorizontal: t.space[4] },
  pressed: { backgroundColor: t.colors.surfaceSunken },
  flag: { fontSize: 24 },
  texts: { flex: 1 },
  code: { ...t.type.bodyStrong, color: t.colors.text },
  name: { ...t.type.caption, color: t.colors.textSecondary },
  check: { ...t.type.bodyStrong, color: t.colors.accentText },
  star: { width: t.touchTarget, height: t.touchTarget, alignItems: 'center', justifyContent: 'center' },
  starIcon: { fontSize: 22, color: t.colors.textMuted },
  starOn: { color: t.colors.warningText },
}));
