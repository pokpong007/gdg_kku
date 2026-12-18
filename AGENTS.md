# RainLab agent guide

Run commands from the repository root. Select the skill matching the request and read its SKILL.md before starting. The skills use this project's source and package scripts.

| Goal | Skill | Input → result |
| --- | --- | --- |
| Write six Thai scenes | [thai-drama](.agents/skills/thai-drama/SKILL.md) | `input/brief.txt` → `input/story.json` |
| Render offline | [render-short](.agents/skills/render-short/SKILL.md) | `input/story.json` + optional `input/voice/1.wav` through `6.wav` → `output/short.mp4` |
| Configure Gemini | [gemini-setup](.agents/skills/gemini-setup/SKILL.md) | `config/gemini.json` for model and voice settings only |
| Synthesize speech | [gemini-tts](.agents/skills/gemini-tts/SKILL.md) | `npm run preview` → `output/scene-1.wav` |
| Validate a YouTube upload | [private-upload](.agents/skills/private-upload/SKILL.md) | `npm run upload` → local dry run |

## Workflow

- Install with `npm ci` if dependencies are missing. Use `npm test` for local tests and `npm run render` for an offline build. Inspect the six JPGs and the rendered clip before reporting success.
- Preserve the user's current script before rewriting it. Keep [examples/story.json](examples/story.json) as the clean reference. Validate the six scenes against [src/common.mjs](src/common.mjs).
- Use [src/art.mjs](src/art.mjs) for visuals, [src/render.mjs](src/render.mjs) for timing and mixing, and [src/tts.mjs](src/tts.mjs) for voice selection. The default sample includes music only.
- Check [docs/VOICE.md](docs/VOICE.md) before API work. Never read, print or commit credentials. Keep account setup with the owner.
- Keep upload checks local unless explicitly asked to publish. See [docs/ADVANCED.md](docs/ADVANCED.md) for owner workflows. Do not commit generated media.
