# dsh-whale-persona-panel · Persona Panel

An independent persona panel plugin for DeepSeek Harness (desktop and web UI) and the official QQ bot. Keep one active character card, its long-term memory and its digital-life settings in one place.

> The plugin was previously named `dsh-persona-panel`. It was renamed to `dsh-whale-persona-panel` to avoid a name clash with an existing community plugin.

## Install

Search for **Persona Panel** in the DeepSeek Harness plugin market, or install this GitHub repository from the command line:

```bash
# Use the profile name of your own deployment; desktop and web are the common ones.
dsh plugin --profile desktop add github:AlcodFBIOPEN/dsh-whale-persona-panel
```

After installing, enable the plugin and refresh the UI; a **人物面板 / Persona Panel** button appears in the sidebar. Requires DeepSeek Harness `^0.4.0-rc.1` (see `engines.dsh` in `package.json`). The plugin UI ships with Chinese and English text.

## Features

- **Character cards**: create, edit, duplicate and delete cards; only one card is active at a time and the switch in the top-right corner changes it. Fields cover avatar, name, relation, gender, age, self / user address, identity, appearance, personality, tone, speaking habits, taboos, likes, dislikes, background, example dialogue, opening line and long-term memory.
- **My avatar**: your own avatar sits in the top-right corner, separate from character cards.
- **Chat-style avatars**: optionally lay out desktop messages as a chat, with your avatar on the right and the assistant's avatar on the left; avatar size, corner radius and assistant avatar spacing are adjustable. Mutually exclusive with the same-named feature of the wallpaper engine plugin.
- **Copy / paste**: copy a card to the clipboard, or paste a card JSON or plain persona text and let the plugin detect common fields.
- **Long-term memory and growth memory**: every card keeps its own long-term memory. A `persona_memory` tool turns things worth remembering into candidates; nothing is written to the card until you confirm.
- **Digital life**: per-card switch and settings, injected together with the card; logs are shown folded by year / month / day.
- **Update watch**: follow GitHub repositories or npm packages; the plugin checks for version / commit changes daily and records summaries and rule-based suggestions.
- **Market link**: the button at the bottom of the panel opens this plugin's card in the plugin market through the market link protocol.

## Privacy

Character cards, avatars, long-term memory and settings stay in the local plugin data directory (`~/.dsh/persona-panel/state.json` by default, configurable with `dataDir`). The plugin does not upload this data automatically. `syncBridge` is off by default and only syncs character cards into an existing local QQ bridge settings file when enabled. The market link is the only place that opens an external page.

## Links

- Full documentation (Chinese): [README.md](README.md)
- Change history: [CHANGELOG.md](CHANGELOG.md)
- Security policy: [SECURITY.md](SECURITY.md)

## Credits

Design ideas for persona / long-term memory management came from the QQ bridge plugin (`cheems135/dsh-qq-bridge`); the interaction for custom chat avatars was inspired by the wallpaper engine plugin (`dsh-plugin-wallpaper-engine`). This plugin's chat-avatar feature and that plugin's are mutually exclusive.

MIT License.
