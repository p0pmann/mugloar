const compactFormat = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const fullFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

export const COMPACT_FROM = 1000;

export const formatCompact = (value: number) => compactFormat.format(value);

export const formatFull = (value: number) => fullFormat.format(value);

export const isCompacted = (value: number) => Math.abs(value) >= COMPACT_FROM;
