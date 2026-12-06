"use client";

import db from "@/db/develop/db.json";
import { useState } from "react";
import { randomSpawnForAnimation, shuffle } from "@/util/random";
import { decorateWord } from "@/util/level";
import styles from "./Game.module.css";

type CharStatus = "match" | "miss" | "pend";

interface Char {
  value: string;
  status: CharStatus;
}

const BEST_SCORE_KEY = "type-ninja-best-score";
const segmenter = new Intl.Segmenter();

function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

function readBestScore(): number {
  if (typeof window === "undefined") return 0;
  try {
    const score = Number(localStorage.getItem(BEST_SCORE_KEY) ?? 0);
    return Number.isSafeInteger(score) && score > 0 ? score : 0;
  } catch {
    return 0;
  }
}

function matchText(target: string, input: string): Char[] {
  const typedChars = graphemes(input);

  return graphemes(target).map((value, idx) => {
    const status: CharStatus =
      idx >= typedChars.length ? "pend" : value === typedChars[idx] ? "match" : "miss";

    return { value, status };
  });
}

function renderStatus(chars: Char[]) {
  const colors: Record<CharStatus, string> = {
    match: "text-zen-foreground line-through",
    miss: "text-[#522929]",
    pend: "text-zen-muted",
  };

  return chars.map(({ value, status }, idx) => (
    <span key={idx} className={colors[status]}>
      {value}
    </span>
  ));
}

export function Game() {
  const [words, setWords] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState("");
  const [userInput, setUserInput] = useState<string>("");
  const [idx, setIdx] = useState<number>(0);
  const [spawnStyle, setSpawnStyle] = useState<ReturnType<typeof randomSpawnForAnimation> | null>(
    null,
  );
  const [missCount, setMissCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [bestScore, setBestScore] = useState(readBestScore);
  const isGameOver = missCount >= 3;
  const isPlaying = hasStarted && !isGameOver;

  function recordBestScore(score: number) {
    if (score <= bestScore) return;

    setBestScore(score);

    try {
      localStorage.setItem(BEST_SCORE_KEY, String(score));
    } catch {
      // Keep the in-memory best even if saving fails.
    }
  }

  function startGame() {
    const shuffledWords = shuffle([...db.words.en]);
    setWords(shuffledWords);
    setCurrentWord(decorateWord(0, shuffledWords[0] ?? ""));
    setIdx(0);
    setUserInput("");
    setMissCount(0);
    setFinishedCount(0);
    setSpawnStyle(randomSpawnForAnimation(0));
    setHasStarted(true);
  }

  function advanceWord(nextFinishedCount: number) {
    const nextIdx = idx + 1;
    setIdx(nextIdx);
    setCurrentWord(decorateWord(nextFinishedCount, words[nextIdx] ?? ""));
    setUserInput("");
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
            onClick={startGame}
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
          style={spawnStyle}
          className={`${styles.word} text-center text-5xl leading-tight tracking-wide sm:text-7xl`}
          onAnimationEnd={() => {
            const nextMissCount = missCount + 1;
            advanceWord(finishedCount);
            setMissCount(nextMissCount);
            if (nextMissCount >= 3) recordBestScore(finishedCount);
          }}
        >
          {getWord()}
        </div>
      )}

      {/* Game over display */}
      {isPlaying && (
        <input
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- the input only mounts after the player presses Start or Restart, and typing is the game's only control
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
            onClick={startGame}
          >
            Restart
          </button>
        </div>
      )}
    </main>
  );
}
