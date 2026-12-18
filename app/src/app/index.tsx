import { Text, View } from 'react-native';
import { makeStyles } from '../theme';

/** Placeholder until the converter UI is built (next step). */
export default function Converter() {
  const s = useStyles();
  return (
    <View style={s.root}>
      <Text style={s.title}>NairaRate</Text>
      <Text style={s.caption}>Rates are for information only.</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.space[2], backgroundColor: t.colors.background },
  title: { ...t.type.title, color: t.colors.text },
  caption: { ...t.type.caption, color: t.colors.textMuted },
}));
