export type Mission = { to: string; brief: string; done: string };

export const missions: Mission[] = [
  {
    to: "Moon",
    brief: "Drop a flag off at the Moon.",
    done: "Flag planted, no questions asked.",
  },
  {
    to: "Sun",
    brief: "Take an umbrella to the Sun.",
    done: "The umbrella lasted a fraction of a second.",
  },
  {
    to: "Mars",
    brief: "Deliver a pizza to the Mars rover.",
    done: "The rover didn't tip.",
  },
  {
    to: "Asteroid Belt",
    brief: "Hand a parcel to some rock in the belt.",
    done: "Delivered to a rock, probably the right one.",
  },
  {
    to: "Jupiter",
    brief: "Give Jupiter a diet plan.",
    done: "Jupiter ate the diet plan.",
  },
  {
    to: "Saturn",
    brief: "Bring Saturn a hula hoop.",
    done: "Saturn says it's too small.",
  },
  {
    to: "Neptune",
    brief: "Deliver a scarf to Neptune.",
    done: "The scarf is somewhere past Uranus now.",
  },
  {
    to: "Voyager 1",
    brief: "Give Voyager 1 a birthday card, 49 years late.",
    done: "First mail Voyager has had since 1977.",
  },
  {
    to: "Proxima Centauri",
    brief: "Mail a postcard to Proxima Centauri.",
    done: "Longest mail run ever, no tracking.",
  },
];
