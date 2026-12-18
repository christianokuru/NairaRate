import { ScrollView, Text, View } from 'react-native';
import { makeStyles } from '../theme';
import { CurrencyChip } from './CurrencyChip';

interface Props {
  favourites: readonly string[];
  selected: string;
  onSelect: (code: string) => void;
}

export function FavouriteChips({ favourites, selected, onSelect }: Props) {
  const s = useStyles();
  if (favourites.length === 0) return null;
  return (
    <View style={s.wrap}>
      <Text style={s.label}>Favourites</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
        {favourites.map((code) => (
          <CurrencyChip key={code} code={code} selected={code === selected} onPress={() => onSelect(code)} />
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: t.space[2] },
  label: { ...t.type.overline, color: t.colors.textMuted },
  row: { gap: t.space[2], paddingRight: t.space[4] },
}));
