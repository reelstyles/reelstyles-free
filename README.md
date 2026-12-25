# ReelStyles Free 2026.12.25

10 video styles for Claude Code and other coding agents. You pick a style, give your agent a topic, and it animates the film in code and renders an MP4 on your computer.

This repo holds the 10 free ones; you can watch all 161+ on [reelstyles.com](https://reelstyles.com/?utm_source=github-free). Each clip below was made with its kit. All 10 kits are complete and MIT licensed, so you can use them in paid work too.

**Install in one line** (needs Node.js; adds the skill for Claude Code, Codex, Cursor, Gemini CLI and more than 70 other agents):

```
npx skills add reelstyles/reelstyles-free
```

Then tell your agent **"set up ReelStyles"** and ask for "a 20 s video about coffee in the whiteboard style". The first video takes about 20 minutes, setup included. After that a short video renders in a few minutes. Claude Code can also add it as a plugin, see "Install in Claude Code" below.

[<img src="previews/dark-keynote.gif" alt="Dark Keynote" width="400">](https://reelstyles.com/style/dark-keynote)
[<img src="previews/whiteboard.gif" alt="Whiteboard explainer" width="400">](https://reelstyles.com/style/whiteboard)
[<img src="previews/doodle-film.gif" alt="Doodle film" width="400">](https://reelstyles.com/style/doodle-film)
[<img src="previews/kinetic-type.gif" alt="Kinetic type" width="400">](https://reelstyles.com/style/kinetic-type)
[<img src="previews/stick-metaphor.gif" alt="Stick-figure metaphor Short" width="400">](https://reelstyles.com/style/stick-metaphor)
[<img src="previews/guess-quiz.gif" alt="Countdown guessing quiz" width="400">](https://reelstyles.com/style/guess-quiz)
[<img src="previews/comic-panels.gif" alt="Pop comic panels" width="400">](https://reelstyles.com/style/comic-panels)
[<img src="previews/midcentury-toon.gif" alt="Mid-century cartoon" width="400">](https://reelstyles.com/style/midcentury-toon)
[<img src="previews/text-story.gif" alt="Chat text story" width="400">](https://reelstyles.com/style/text-story)
[<img src="previews/cel-anime-80s.gif" alt="Cel anime 80s" width="400">](https://reelstyles.com/style/cel-anime-80s)

These 10 are yours to keep. ReelStyles has 151 more styles, among them painterly, 3D and craft looks. Single styles are paid from $9, and Full has all 161. Current prices and every style: https://reelstyles.com/pricing?utm_source=free-kit

Each kit is a set of plain files: a style guide, scene templates, render steps and a rubric the agent checks its own frames against. Any agent that can read files and use a terminal can work with them, for example Claude Code, Codex, OpenCode, Cursor, Gemini CLI, GitHub Copilot, Cline, Windsurf or Roo Code. The agent writes each scene in code and HyperFrames renders it on your computer. You don't need an AI video model for this.

**Start here:** tell your agent **"set up ReelStyles"**. It runs the `reelstyles-setup` skill, which checks for Node.js 22.19+, ffmpeg and Chrome and asks before it installs anything missing. Then it connects ReelStyles to your agent and renders a 5 s test film. You can also run the script yourself: `bash setup/setup.sh install`, then `wire auto`, then `test` (on Windows PowerShell: `powershell -ExecutionPolicy Bypass -File setup\setup.ps1 install`, then the same commands).

After that, ask for a film: **"Read skills/reelstyles/SKILL.md, then make me a 30 s video about TOPIC in the STYLE style."** Replace TOPIC with your subject and STYLE with a style from `skills/reelstyles/STYLES.md`.

## Install in Claude Code
```
/plugin marketplace add reelstyles/reelstyles-free
/plugin install reelstyles-free@reelstyles-free
```
To update later, run `/plugin marketplace update reelstyles-free`.

## Use it with Codex, OpenCode, Cursor, Gemini CLI, GitHub Copilot, Cline, Windsurf or Roo Code
Clone this repo (or unzip it), open the folder in your agent and say **"set up ReelStyles"**. The folder already has the files each agent looks for: `AGENTS.md` (Codex, OpenCode, Cursor, Copilot, Cline, Windsurf, Roo Code), `GEMINI.md` (Gemini CLI), `.claude/CLAUDE.md` (Claude Code without the plugin), and the two skills in `.agents/skills/`, `.github/skills/` (Copilot in VS Code) and `.cline/skills/`.

To make films in another project folder, run `bash setup/setup.sh wire auto --dir <that folder>` (Windows: `setup\setup.ps1 wire auto --dir <that folder>`). It adds short pointer files there for the agents it finds on your computer, or for the ones you name: `claude codex opencode cursor roo cline gemini copilot windsurf`. To update, run `git pull`.

## What you need
Node.js 22.19 or newer, ffmpeg, and Chrome or Chromium (HyperFrames uses it to render). The setup skill can install them for you if you say yes. Long films render faster on a computer with more CPU cores.

## What it runs and downloads
- Setup (`setup/setup.sh`, on Windows `setup/setup.ps1`) checks for Node.js 22.19+, ffmpeg, git and Chrome. For anything missing it shows the install command (Homebrew, apt, dnf or winget) and asks before it runs it. On Linux without Node it runs nvm's official installer, which ships here as `setup/nvm-install.sh`.
- `wire` adds a short note to the agent's skill or rules folder of the project you name (for example `.claude/skills`, `.agents/skills`, `AGENTS.md`, `GEMINI.md` or `.cursor/rules`) so the agent finds ReelStyles there. It only touches agents it finds on your computer, or the ones you name.
- Rendering runs HyperFrames through npx, pinned to `hyperframes@0.10.46`. npm downloads it once, and HyperFrames downloads its own headless Chrome.
- The film pages load the GSAP animation library from jsDelivr (`gsap@3.12.5`).
- Free narration uses Kokoro through HyperFrames, and its voice model downloads the first time you use it.
- Once per session the agent reads `https://reelstyles.com/release.json` (the current version number) to tell you when new styles are out.
- Your topics, scripts and films stay on your computer. Nothing is sent to ReelStyles, and the kits need no account or API key.

## Licence
MIT. You can use, change and share these kits, also for commercial work. The full text is in LICENSE. Open-source parts keep their own licences; see LICENSES in each kit.

## More styles
10 free styles, paid from $9, see current prices at https://reelstyles.com/pricing?utm_source=free-kit

If a film came out well, a star on this repo helps other people find it.
