export type Stop = {
  name: string;
  image: string;
  hue?: number;
  km: number;
  light: string;
  fact: string;
  source?: string;
  density?: number;
  hazard?: Hazard;
};

export const stops: Stop[] = [
  {
    name: "Earth",
    image: "Earth.png",
    km: 0,
    light: "0 s",
    fact: "The only known planet with biryani.",
  },
  {
    name: "Moon",
    image: "Moon.png",
    km: 384_400,
    light: "1.3 s",
    fact: "No air, no Wi-Fi, no thank you.",
  },
  {
    name: "Sun",
    image: "Sun2.png",
    km: 150_000_000,
    light: "8 min 20s",
    fact: "Chick Magnet.",
    hazard: "flares",
  },
  {
    name: "Mars",
    image: "Planet3.png",
    hue: 40,
    km: 225_000_000,
    light: "3-22 min",
    fact: "Girls go to Mars, to get candy bars.",
  },
  {
    name: "Asteroid Belt",
    image: "Asteroid.png",
    km: 404_000_000,
    light: "about 22 min",
    fact: "It's mostly empty space: Han Solo lied.",
    hazard: "belt",
  },
  {
    name: "Jupiter",
    image: "Planet4.png",
    hue: 70,
    km: 778_000_000,
    light: "33-54 min",
    fact: "Home of the Keis. R.I.P Mateo Algo",
  },
  {
    name: "Saturn",
    image: "Planet1.png",
    km: 1_430_000_000,
    light: "1 h 7 min - 1 h 32 min",
    fact: "It actually floats on water!",
  },
  {
    name: "Neptune",
    image: "Planet.png",
    km: 4_500_000_000,
    light: "about 4 h 10 min",
    fact: "One year lasts about 165 of ours.",
    hazard: "void",
  },
  {
    name: "Voyager 1",
    image: "Voyager.png",
    km: 25_900_000_000,
    light: "just over a day",
    fact: "Carries a golden record, in case aliens own a player.",
    hazard: "void",
  },
  {
    name: "Proxima Centauri",
    image: "Sun1.png",
    hue: -50,
    km: 40_150_000_000_000,
    light: "4.24 years",
    fact: "If you left walking now, you'd be extremely late.",
    hazard: "void",
  },
];

export type Hazard = "flares" | "belt" | "void";
