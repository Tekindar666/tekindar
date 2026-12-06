'use client';

import db from '@/db/develop/db.json';
import { useEffect, useState } from 'react';
import { randomSpawnForAnimation, shuffle } from '@/util/random';
import { decorateWord } from '@/util/level';
import styles from './Game.module.css';

type CharStatus = 'match' | 'miss' | 'pend';

interface Char {
  value: string;
  status: CharStatus;
}

async function fetchWords(): Promise<string[]> {
  const words = db.words.en;
  return words;
}

function matchText(target: string, input: string): Char[] {
  const typedChars = [...input];

  return [...target].map((value, idx) => {
    const status: CharStatus =
      idx >= typedChars.length
        ? 'pend'
        : value === typedChars[idx]
          ? 'match'
          : 'miss';

    return { value, status };
  });
}

function renderStatus(chars: Char[]) {
  const colors: Record<CharStatus, string> = {
    match: 'text-zen-foreground line-through',
    miss: 'text-[#522929]',
    pend: 'text-zen-muted',
  };

  return chars.map(({ value, status }, idx) => (
    <span key={idx} className={colors[status]}>
      {value}
    </span>
  ));
}

export function Game() {
  const [words, setWords] = useState<string[]>(['hello', 'world']);
  const [currentWord, setCurrentWord] = useState('hello');
  const [userInput, setUserInput] = useState<string>('');
  const [idx, setIdx] = useState<number>(0);
  const [spawnStyle, setSpawnStyle] = useState<ReturnType<
    typeof randomSpawnForAnimation
  > | null>(null);
  const [missCount, setMissCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const isGameOver = missCount >= 3;
  const isPlaying = hasStarted && !isGameOver;

  // fetch words list
  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await fetchWords();
        if (result) {
          setWords(shuffle(result));
        }
      } catch (error) {
        throw new Error(`error: ${error}`);
      }
    };
    fetch();
  }, []);

  // fetch highest score
  useEffect(() => {
    try {
      const saved = localStorage.getItem('type-ninja-best-score');
      const score = saved === null ? 0 : Number(saved);

      if (Number.isSafeInteger(score) && score > 0) {
        setBestScore(score);
      }
    } catch (error) {
      throw new Error(`error when reading local storage data, ${error}`);
    }
  }, []);

  // update highest score
  useEffect(() => {
    if (!isGameOver || finishedCount <= bestScore) return;

    setBestScore(finishedCount);

    try {
      localStorage.setItem('type-ninja-best-score', String(finishedCount));
    } catch {
      // Keep the in-memory best even if saving fails.
    }
  }, [isGameOver, finishedCount, bestScore]);

  function restartGame() {
    const shuffledWords = shuffle([...db.words.en]);
    setWords(shuffledWords);
    setCurrentWord(decorateWord(0, shuffledWords[0] ?? ''));
    setIdx(0);
    setUserInput('');
    setMissCount(0);
    setFinishedCount(0);
    setSpawnStyle(randomSpawnForAnimation(0));
  }

  function advanceWord(nextFinishedCount: number) {
    const nextIdx = idx + 1;
    setIdx(nextIdx);
    setCurrentWord(decorateWord(nextFinishedCount, words[nextIdx] ?? ''));
    setUserInput('');
    setSpawnStyle(randomSpawnForAnimation(nextFinishedCount));
  }

  function getWord() {
    return <div>{renderStatus(matchText(currentWord, userInput))}</div>;
  }

  return (
    <main className="relative h-dvh overflow-hidden">
      {/* game start state */}
      {!hasStarted && (
        <div className="grid h-full place-items-center">
          <button
            type="button"
            className="cursor-pointer rounded border px-6 py-3 text-2xl"
            onClick={() => {
              setCurrentWord(decorateWord(0, words[0] ?? ''));
              setSpawnStyle(randomSpawnForAnimation(0));
              setHasStarted(true);
            }}
          >
            Start game
          </button>
        </div>
      )}

      {/* game info */}
      {hasStarted && (
        <div className="absolute top-0 left-0 z-10 p-4 text-xl sm:text-2xl">
          <p>done: {finishedCount}</p>
          <p className="text-[#522929]">miss: {missCount}</p>
          <p>bestScore: {bestScore}</p>
        </div>
      )}

      {/* The gaming part */}
      {spawnStyle && isPlaying && (
        <div
          key={idx}
          style={spawnStyle as React.CSSProperties}
          className={`${styles.word} text-center text-5xl leading-tight tracking-wide sm:text-7xl`}
          onAnimationEnd={() => {
            advanceWord(finishedCount);
            setMissCount((current) => current + 1);
          }}
        >
          {getWord()}
        </div>
      )}

      {/* Game over display */}
      {isPlaying && (
        <input
          autoFocus
          className="sr-only"
          aria-label="Type current word"
          value={userInput}
          onChange={(e) => {
            const nextInput = e.target.value;
            if (nextInput === currentWord) {
              const nextFinishedCount = finishedCount + 1;
              setFinishedCount(nextFinishedCount);
              advanceWord(nextFinishedCount);
            } else {
              setUserInput(e.target.value);
            }
          }}
        />
      )}
      {isGameOver && (
        <div className="flex h-full flex-col items-center justify-center gap-8 text-center">
          <h1 className="text-5xl font-bold sm:text-7xl">Game over</h1>
          <p className="text-2xl sm:text-3xl">Best score: {bestScore}</p>
          <button
            type="button"
            className="cursor-pointer rounded border px-6 py-3 text-2xl"
            onClick={restartGame}
          >
            Restart
          </button>
        </div>
      )}
    </main>
  );
}
