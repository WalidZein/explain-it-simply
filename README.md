# Explain it simply

Two prompts for **Claude** and **ChatGPT**, with a short guide:

1. **Simple answers:** instructions that make every answer short and easy to read.
2. **Visual answers:** a prompt that turns any topic into a page with pictures.

- **Guide:** https://walidzein.github.io/explain-it-simply/ (asks for Arabic or English)
- **Arabic:** https://walidzein.github.io/explain-it-simply/ar/
- **English:** https://walidzein.github.io/explain-it-simply/en/

اتنين prompt جاهزين للنسخ: واحد يخلّي الإجابات قصيرة وسهلة، والتاني يشرحلك أي موضوع بالصور.

## Where the prompts come from

- Simple answers is adapted from the `eli5.md` output style in [Lydia Hallie's post](https://x.com/lydiahallie/status/2080378470111256907).
- Visual answers starts with the ELI5 prompt from [Thariq Shihipar's post](https://x.com/trq212/status/2090884854590382515), also published as [a Claude plugin](https://github.com/anthropics/claude-plugins-community/tree/main/eli5). The build steps and rules after it were added for this guide.

Both people work at Anthropic. This is not an official Anthropic or OpenAI page.

## What is in this repo

| Path | What it is |
|---|---|
| `docs/` | The guide, served by GitHub Pages (`index.html` chooses the language, `ar/` Arabic, `en/` English) |
| `docs/example/` | A result of the visual prompt, in both languages |
| `src/holo.js` | The holograms. `npm i`, then `./build.sh` writes `docs/assets/holo/holo.js` |
| `src/pack.mjs` | Simplifies and compresses the 3D models |
| `src/example/build.mjs` | Writes the example page in both languages |

## Licence

Code and guide text: MIT. The 3D models and the quoted prompts have their own terms, listed in `LICENSE` and `licenses/`.

Brain: FreeSurfer fsaverage (cortex) and [SUITPy](https://github.com/DiedrichsenLab/SUITPy) (cerebellum), simplified. Apple, duck and camera: [Poly Haven](https://polyhaven.com), CC0. Fonts: Alexandria and Handjet from Google Fonts.
