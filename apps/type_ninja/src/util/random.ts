import type { CSSProperties } from "react";

/**
 * Shuffles an array in place using the Fisher–Yates algorithm.
 *
 * @typeParam T - The array element type.
 * @param arr - The array to mutate. Pass a copy to preserve the original order.
 * @returns The same array with its elements randomly reordered.
 */
export function shuffle<T>(arr: T[]) {
  let currIdx = arr.length;
  while (currIdx !== 0) {
    const randomIdx = Math.floor(Math.random() * currIdx);
    currIdx--;
    [arr[currIdx], arr[randomIdx]] = [arr[randomIdx], arr[currIdx]];
  }

  return arr;
}

/**
 * Generates CSS custom properties for one word's flight.
 *
 * @remarks
 * Spawn X ranges from 20% to 80%, and rise ranges from -45dvh to -70dvh.
 * Duration is at least 1.5 seconds and less than 3 seconds.
 * Call in an effect or event handler, not during prerendering.
 *
 * @returns Random horizontal position, upward offset, and duration with CSS units.
 */
export function randomSpawnForAnimation(
  finishedCount: number,
): CSSProperties & Record<`--${string}`, string> {
  const x = Math.floor(Math.random() * 61) + 20;
  const y = Math.floor(Math.random() * 26) + 45;

  // some magic logic for find min & max duration that i don't understand
  const min = 0.8 + 0.7 * 2 ** (-finishedCount / 30);
  const max = 1.5 + 1.5 * 2 ** (-finishedCount / 30);
  const duration = Math.floor(Math.random() * min) + max;
  return {
    "--spawn-x": `${x}%`,
    "--rise-y": `-${y}dvh`,
    "--duration": `${duration}s`,
  };
}
