export type Vector3 = {
  warmth: number;
  futurism: number;
  chaos: number;
};

export const addVectors = (a: Vector3, b: Vector3): Vector3 => {
  return {
    warmth: a.warmth + b.warmth,
    futurism: a.futurism + b.futurism,
    chaos: a.chaos + b.chaos,
  };
};

export const calculateDistance = (a: Vector3, b: Vector3): number => {
  return Math.sqrt(
    Math.pow(a.warmth - b.warmth, 2) +
      Math.pow(a.futurism - b.futurism, 2) +
      Math.pow(a.chaos - b.chaos, 2),
  );
};
