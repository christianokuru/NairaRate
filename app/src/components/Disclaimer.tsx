import { Text } from 'react-native';
import { makeStyles } from '../theme';

export function Disclaimer() {
  const s = useStyles();
  return (
    <Text style={s.text}>
      Rates are for information only. Black market rates come from P2P market data; rates for currencies other than USD are estimates.
    </Text>
  );
}

const useStyles = makeStyles((t) => ({
  text: { ...t.type.caption, color: t.colors.textMuted, textAlign: 'center' },
}));
