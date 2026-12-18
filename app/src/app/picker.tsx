import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyRow } from '../components/CurrencyRow';
import { SearchField } from '../components/SearchField';
import { useCurrencyList } from '../hooks/useCurrencyList';
import { useFavourites } from '../hooks/useFavourites';
import { usePersistedStore } from '../hooks/usePersistedStore';
import { useRates } from '../hooks/useRates';
import { converterPrefs } from '../services/preferences';
import { makeStyles } from '../theme';

export default function PickerScreen() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const { blob } = useRates();
  const { favourites, toggle, isFavourite } = useFavourites();
  const [prefs, setPrefs] = usePersistedStore(converterPrefs);
  const sections = useCurrencyList(blob, favourites, query);

  const select = useCallback(
    (currency: string) => {
      setPrefs((p) => ({ ...p, currency }));
      router.back();
    },
    [setPrefs],
  );

  return (
    <View style={s.screen}>
      <View style={s.search}>
        <SearchField value={query} onChangeText={setQuery} />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled
        initialNumToRender={20}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        renderSectionHeader={({ section }) => <Text style={s.sectionHeader}>{section.title}</Text>}
        renderItem={({ item }) => (
          <CurrencyRow
            item={item}
            selected={item.code === prefs.currency}
            favourite={isFavourite(item.code)}
            onSelect={select}
            onToggleFavourite={toggle}
          />
        )}
        ListEmptyComponent={<Text style={s.empty}>No currency matches “{query}”.</Text>}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.surface },
  search: { padding: t.space[4], paddingBottom: t.space[2] },
  sectionHeader: {
    ...t.type.overline, color: t.colors.textMuted, backgroundColor: t.colors.surface,
    paddingHorizontal: t.space[4], paddingTop: t.space[4], paddingBottom: t.space[2],
  },
  empty: { ...t.type.body, color: t.colors.textSecondary, textAlign: 'center', padding: t.space[8] },
}));
