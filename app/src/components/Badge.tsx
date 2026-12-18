import { Text, View } from 'react-native';
import { makeStyles } from '../theme';

type Kind = 'estimate' | 'stale';

const LABEL: Record<Kind, string> = { estimate: 'Estimate', stale: 'Stale' };
const A11Y: Record<Kind, string> = {
  estimate: 'Estimate: derived from the parallel dollar rate',
  stale: 'Stale: source unavailable, showing last known rate',
};

export function Badge({ kind }: { kind: Kind }) {
  const s = useStyles();
  return (
    <View style={[s.badge, kind === 'estimate' ? s.info : s.warning]} accessible accessibilityLabel={A11Y[kind]}>
      <Text style={[s.text, kind === 'estimate' ? s.infoText : s.warningText]}>{LABEL[kind]}</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  badge: { paddingHorizontal: t.space[2], paddingVertical: 2, borderRadius: t.radius.pill, alignSelf: 'flex-start' },
  text: { ...t.type.caption, fontWeight: '600' },
  info: { backgroundColor: t.colors.infoBg },
  infoText: { color: t.colors.infoText },
  warning: { backgroundColor: t.colors.warningBg },
  warningText: { color: t.colors.warningText },
}));
