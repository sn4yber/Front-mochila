const numberFormat = new Intl.NumberFormat('es-MX');

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatTokens(value: number): string {
  return `${formatNumber(value)} ${value === 1 ? 'token' : 'tokens'}`;
}

/** Porcentaje entero sin signo y sin «-0». */
export function formatPercent(value: number): string {
  const rounded = Math.abs(Math.round(value));
  return `${formatNumber(rounded)} %`;
}

/** Exactitud de 0 a 1 → «50 %»; null → «Sin referencia». */
export function formatAccuracy(value: number | null): string {
  return value === null ? 'Sin referencia' : formatPercent(value * 100);
}

export function plural(count: number, one: string, many: string): string {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}

/**
 * Frase de la diferencia de tokens entre Top-K y Mochila, sin signo.
 * saved > 0: Mochila ahorra; saved < 0: Mochila usa más; 0: iguales.
 */
export function describeTokenDifference(saved: number, percent: number): string {
  if (saved === 0) return 'Las dos usan los mismos tokens';
  const amount = formatTokens(Math.abs(saved));
  return saved > 0
    ? `Mochila ahorra ${amount} (${formatPercent(percent)})`
    : `Mochila usa ${amount} más (${formatPercent(percent)})`;
}
