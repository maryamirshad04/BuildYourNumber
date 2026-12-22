# Build Your Number

A small, kid-friendly maths game inspired by the world of number characters made of blocks.

**Play it:** https://buildyournumber-game.vercel.app/

## The story behind it

Today is my nephew Orhan's birthday.

Orhan is completely obsessed with Numberblocks. He knows every character, he counts everything in sight, and he thinks about numbers the way other kids think about dinosaurs. I wanted to give him something I made myself: a game where he gets to meet his number friends, count with them, and watch them join together to make new numbers.

So this is a birthday present in the form of a game. It is built to be easy for a small child to use alone: big buttons, a friendly voice that tells you what to do, no reading needed, and nothing that can go wrong or "lose".

*This is a fan-made, non-commercial gift. It is not affiliated with or endorsed by the makers of Numberblocks. The characters, colours and accessories are my own designs.*

## What you can do

### Play (levels 1 to 10)

Each number is a level, and each level has up to three short steps:

1. **Count.** The number character waves and says hello. Count its blocks and pick the right number.
2. **Add one.** "1 + ? = N". Find the block that makes the number, then drag it into the box (or just tap it).
3. **Other ways.** "? + ? = N". Find two blocks that add up to the number. The two parts hop, slide together and turn into the finished number with a "ta-da".

Finish a level and the next one opens up. You earn stars as you go.

### Build

A free-play area with nothing to win. Pick any two numbers (the total stays within 10) and press **Join** to watch them become a brand new number.

### Made to be friendly

- **A narrator.** A recorded voice (Liam) reads every step aloud, with a standard text-to-speech voice as a backup. The press of a speaker button repeats it.
- **Say your answer.** Tap the microphone and say the number out loud (in browsers that support speech recognition).
- **Drag or tap.** Little hands can do either.
- **Help button.** A round "?" on every screen explains what to do.
- **Sounds.** Cheerful sound effects for joining, getting it right and winning. Menu buttons play a little xylophone note as you hover over them, each with a different tune.
- **Always the right size.** Layout adapts to phones, tablets and laptops, and the characters always stand on the same ground line.
- **A story intro.** A loading screen with the numbers marching through the rain and a rainbow coming out.

## The characters

Every number from 1 to 10 is a real 3D character made of stacked cubes, with a face set into the block, chubby arms and legs, and its own trinket: the 1 has an antenna ring, the 2 wears glasses, the 3 a party hat, the 4 a top hat, the 5 a cap, the 6 two bows, the 7 a glowing star, the 8 a chef hat, the 9 a tie, and the 10 a gold crown. The 7 is a rainbow. They wave, bounce, blink, march and spin when you get something right.

## How it is built

- **Expo (SDK 58) + React Native Web**, written in TypeScript, with Expo Router for screens.
- **three.js** through `@react-three/fiber` and `drei` for the 3D number characters.
- **react-native-svg** for the storybook scenery.
- **Web Audio API** for all sound effects (synthesised, no audio files), and recorded narration clips in `game/public/narration/`.
- **Web Speech API** for voice answers.
- Deployed on **Vercel** from the `game` folder.

## Run it yourself

You need Node.js. From the `game` folder:

```bash
npm install
npx expo start --web
```

Then open http://localhost:8081.

Other useful commands:

```bash
npx tsc --noEmit    # type check
npx expo lint       # lint
npx expo export --platform web   # production build into game/dist
```

## Project layout

```
game/
  app/                 screens (home, world map, play/[n], build)
  src/components/      NumberCharacter (3D), Scene, Intro, BigButton, HelpButton ...
  src/engine/          addition rules, level challenges
  src/services/        narrator, sound effects, narration script
  src/hooks/           progress saving, voice answers
  public/narration/    recorded narrator clips
```

## Happy birthday, Orhan

I hope you have a wonderful day, and that the numbers are as much fun to play with as they are to count.
