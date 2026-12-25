# ReelStyles Free

ReelStyles Free gives Claude Code and other coding agents ready-made video styles for faceless Shorts. You pick a style, give your agent a topic, and it animates the film in code and renders an MP4 on your own computer with HyperFrames. You do not need an AI video model, an account or an API key.

Each style is a set of plain files: a style guide, a rubric the agent checks its own frames against, scene examples and starter files. The agent re-reads the style guide for every scene, so the look stays the same from the first shot to the last.

Free styles include dark keynote, whiteboard explainer, doodle film, kinetic type, stick-figure metaphor, countdown guessing quiz, pop comic panels, mid-century cartoon, chat text story and cel anime 80s.

## What is in this plugin

The starter files are Markdown pages that hold the code in fenced blocks. The skill tells your agent to write them out into your project folder before it builds a film.

This plugin edition holds only text and JSON files. Its starter files are for 9:16 Shorts; for 16:9 your agent lays the same shots out wide. The helper engine code of each kit and the fonts are not included. The style guides name every helper function, so your agent writes the few it needs as small plain functions.

## Install

In Claude Code 2.1.275 or later:

```
/plugin install reelstyles-free --marketplace reelstyles/reelstyles-free
```

## What you need

Node.js 22.19 or newer, ffmpeg, and Chrome or Chromium. The setup skill checks them and asks before it installs anything.

## What it runs and downloads

- `npx -y hyperframes@0.10.46` (pinned) from npm: lint, stills, transcription of the user's own voice recording, and the MP4 render. HyperFrames downloads Chrome the first time, and its transcribe step downloads a local speech-to-text model (Parakeet) once.
- The starter files load GSAP 3.12.5 from cdn.jsdelivr.net when Chrome renders the film.
- In episode mode the agent searches the web for facts about the topic you give it.
- ffmpeg and Node.js on your computer for sound and the helper tools. The setup skill installs a missing tool only with your yes.

## Privacy

Your topics, scripts, recordings and films stay on your computer. The plugin sends nothing to ReelStyles and collects no data.

## Licence

MIT.
