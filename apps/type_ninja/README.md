This is a typing game inspired by fruit ninja in next.js

## Getting Started

run locally

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## feature plan

### Game progression

- Pass a minimum and maximum duration range to the animation generator instead of using a fixed range.
- Gradually shorten the duration range as the player completes more texts, making the animation faster over time.
- Increase text complexity at these milestones, with each stage building on the previous ones:
  - **20 texts:** Capitalize the text, for example `Random`.
  - **50 texts:** Add a random number from 1 to 100, for example `Random25`.
  - **75 texts:** Add special characters before and/or after the text. The characters do not need to form a matching pair, for example `[Random25]` or `[Random25'`.
  - **100 texts:** Compound two strings into one, for example `randomString`.
