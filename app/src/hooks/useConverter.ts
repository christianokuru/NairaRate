import { parseAmount, type RatesBlob } from '@nairarate/shared';
import { useCallback, useMemo, useState } from 'react';
import { config } from '../config';
import { converterPrefs, type ConverterMode } from '../services/preferences';
import { sanitizeAmountInput } from '../utils/amountInput';
import { buildConversion } from '../utils/conversion';
import { usePersistedStore } from './usePersistedStore';

/** Converter state + derived result. The screen only renders what this returns. */
export function useConverter(blob: RatesBlob | null) {
  const [prefs, setPrefs] = usePersistedStore(converterPrefs);
  const [amountText, setAmountText] = useState('100');

  const amount = useMemo(() => {
    const n = parseAmount(amountText);
    return n === null || n > config.maxAmount ? null : n;
  }, [amountText]);

  const rate = blob?.currencies[prefs.currency];
  const view = useMemo(
    () => buildConversion(rate, prefs.currency, amount, prefs.direction, prefs.mode),
    [rate, prefs.currency, amount, prefs.direction, prefs.mode],
  );

  const onAmountChange = useCallback((text: string) => setAmountText(sanitizeAmountInput(text)), []);
  const swap = useCallback(
    () => setPrefs((p) => ({ ...p, direction: p.direction === 'FX_TO_NGN' ? 'NGN_TO_FX' : 'FX_TO_NGN' })),
    [setPrefs],
  );
  const setMode = useCallback((mode: ConverterMode) => setPrefs((p) => ({ ...p, mode })), [setPrefs]);
  const setCurrency = useCallback((currency: string) => setPrefs((p) => ({ ...p, currency })), [setPrefs]);

  return { prefs, amountText, amount, rate, view, onAmountChange, swap, setMode, setCurrency };
}
