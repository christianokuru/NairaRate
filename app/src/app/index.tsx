import { router } from 'expo-router';
import { useCallback } from 'react';
import { Keyboard, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmountField } from '../components/AmountField';
import { Disclaimer } from '../components/Disclaimer';
import { FavouriteChips } from '../components/FavouriteChips';
import { ResultCard } from '../components/ResultCard';
import { SegmentedControl } from '../components/SegmentedControl';
import { StatusLine } from '../components/StatusLine';
import { SwapButton } from '../components/SwapButton';
import { useConverter } from '../hooks/useConverter';
import { useFavourites } from '../hooks/useFavourites';
import { useNow } from '../hooks/useNow';
import { useRates } from '../hooks/useRates';
import type { ConverterMode } from '../services/preferences';
import { makeStyles, useTheme } from '../theme';

const MODES = [
  { value: 'official', label: 'CBN' },
  { value: 'black', label: 'Black market' },
] as const satisfies readonly { value: ConverterMode; label: string }[];

export default function ConverterScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const rates = useRates();
  const c = useConverter(rates.blob);
  const { favourites } = useFavourites();

  const openPicker = useCallback(() => {
    Keyboard.dismiss();
    router.push('/picker');
  }, []);
  const fxIsSource = c.prefs.direction === 'FX_TO_NGN';

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl refreshing={rates.refreshing} onRefresh={rates.refresh} tintColor={colors.accent} colors={[colors.accent]} />
      }
    >
      <View style={s.header}>
        <Text style={s.title} accessibilityRole="header">NairaRate</Text>
        <StatusLine updatedAt={rates.blob?.updatedAt ?? null} now={now} refreshing={rates.refreshing} error={rates.error} />
      </View>

      <SegmentedControl options={MODES} value={c.prefs.mode} onChange={c.setMode} accessibilityLabel="Rate type" />

      <View>
        <AmountField
          code={c.view.fromCode}
          value={c.amountText}
          onChangeText={c.onAmountChange}
          {...(fxIsSource ? { onPressCurrency: openPicker } : {})}
        />
        <SwapButton onPress={c.swap} />
        <ResultCard
          view={c.view}
          currency={c.prefs.currency}
          onSwitchToBlack={() => c.setMode('black')}
          {...(!fxIsSource ? { onPressCurrency: openPicker } : {})}
        />
      </View>

      <FavouriteChips favourites={favourites} selected={c.prefs.currency} onSelect={c.setCurrency} />
      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.background },
  content: { paddingHorizontal: t.space[4], gap: t.space[5], maxWidth: 560, width: '100%', alignSelf: 'center' },
  header: { gap: t.space[1] },
  title: { ...t.type.title, color: t.colors.text },
}));
