import { Pressable, Text, View } from 'react-native';
import { makeStyles } from '../theme';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  const s = useStyles();
  return (
    <View style={s.track} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[s.segment, selected && s.selected]}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Text style={[s.label, selected && s.labelSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  track: { flexDirection: 'row', backgroundColor: t.colors.surfaceSunken, borderRadius: t.radius.md, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.sm },
  selected: { backgroundColor: t.colors.surfaceRaised, ...t.elevation.sm },
  label: { ...t.type.label, color: t.colors.textSecondary },
  labelSelected: { color: t.colors.text, fontWeight: '600' },
}));
