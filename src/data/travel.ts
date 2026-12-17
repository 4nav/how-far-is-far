export const speeds = { Light: 0, Voyager: 61_000, Jet: 900, Walking: 5 };
export type Speed = keyof typeof speeds;

export function travelTime(km: number, kmh: number) {
  const hours = km / kmh;
  const days = hours / 24;

  const show = (n: number, unit: string) =>
    `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${unit}`;

  if (hours < 48) return show(hours, "hours");
  if (days < 730) return show(days, "days");
  return show(days / 365.25, "years");
}

export const units = {
  km: 1,
  Smoots: 0.0017018,
  Earths: 12_742,
  Bridges: 0.62,
};

export type Unit = keyof typeof units;

export function distance(km: number, unit: Unit) {
  const n = km / units[unit];
  const short = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  return `${short.format(n)} ${unit}`;
}
