# Contributing

Thanks for taking a look at `dsh-whale-persona-panel` (人物面板).

## Before opening a pull request

1. Keep changes focused and describe what you changed and why.
2. Do not commit local data: `state.json`, avatars, memory, digital-life logs, or personal paths. The default character-card template in `index.js` must stay free of personal information.
3. Do not rename public routes or exports without an update on both the host (`index.js`) and client (`client.js`) side.
4. Run the checks locally (Node.js 22+):

   ```bash
   node --check index.js
   node --check client.js
   node test/manifest.mjs
   node test/smoke.mjs
   ```

## Reporting bugs

Please open an issue with your DeepSeek Harness version, plugin version (`package.json`), what you expected, and what happened. Screenshots or logs are welcome, but remove personal data first. For security problems, follow [SECURITY.md](SECURITY.md) instead of a public issue.

## Presets and persona content

Character cards are user data. If you want to contribute a sample card, keep it fictional and do not include anyone's private information or real-world personal details.
