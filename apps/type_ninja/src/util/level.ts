/**
 * Determines the zero-based level reached for a completed-word count.
 *
 * @param finishedCount - Number of words completed.
 * @returns The index of the highest threshold less than or equal to `finishedCount`.
 */
function countLevel(finishedCount: number): number {
  const LEVEL_THRESHHOLDS = [0, 5, 10, 15, 20];

  // find the last threshold that's less or equal to finishedCount.
  let left = 0;
  let right = LEVEL_THRESHHOLDS.length - 1;
  while (left < right) {
    // use right biased binary search
    const mid = Math.floor((left + right + 1) / 2);
    const midVal = LEVEL_THRESHHOLDS[mid];
    if (midVal <= finishedCount) {
      left = mid;
    } else {
      right = mid - 1;
    }
  }
  return left;
}

/**
 * Decorates a word according to the supplied difficulty level.
 *
 * @param finishedCount - Number of completed words used to determine the level.
 * @param word - Word to decorate.
 * @returns The decorated word, or the original word for an unknown level.
 */
export function decorateWord(finishedCount: number, word: string): string {
  if (!word) {
    return "";
  }

  const level = countLevel(finishedCount);

  switch (level) {
    case 0:
      return word;

    // cap first letter
    case 1: {
      const wordArr = word.split("");
      wordArr[0] = word[0].toUpperCase();
      return wordArr.join("");
    }

    // cap a random char
    case 2: {
      const wordArr = word.split("");
      const randIdx = Math.floor(Math.random() * wordArr.length);
      wordArr[randIdx] = word[randIdx].toUpperCase();
      return wordArr.join("");
    }

    // add a number to end
    case 3: {
      const randInt = Math.floor(Math.random() * 100) + 1;
      word += String(randInt);
      return word;
    }

    // surround with special char
    case 4: {
      const SPECIAL_CHARACTERS = "!@#$%^&*()_+-=[]{}";
      const idx1 = Math.floor(Math.random() * SPECIAL_CHARACTERS.length);
      const idx2 = Math.floor(Math.random() * SPECIAL_CHARACTERS.length);
      return SPECIAL_CHARACTERS[idx1] + word + SPECIAL_CHARACTERS[idx2];
    }

    default:
      return word;
  }
}
