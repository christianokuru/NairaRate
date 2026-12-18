import { Pressable, Text, View } from 'react-native';
import { makeStyles } from '../theme';

export function SwapButton({ onPress }: { onPress: () => void }) {
  const s = useStyles();
  return (
    <View style={s.wrap}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [s.button, pressed && s.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Swap currencies"
        hitSlop={8}
      >
        <Text style={s.icon}>⇅</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { alignItems: 'center', marginVertical: -t.space[3], zIndex: t.zIndex.sticky },
  button: {
    width: t.touchTarget, height: t.touchTarget, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center',
    backgroundColor: t.colors.accent, borderWidth: 4, borderColor: t.colors.background,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
  icon: { fontSize: 22, lineHeight: 24, color: t.colors.onAccent, fontWeight: '700' },
}));
