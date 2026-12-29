# open-tts

Platform-agnostic text-to-speech playback engine, multi-provider registry, browser audio/storage adapters, and shared React UI components used by [Aloud](https://github.com/adrianlyjak/obsidian-aloud-tts).

## Exports

- `open-tts` — playback store, chunk player, settings store, and TTS provider registry
- `open-tts/browser` — `WebAudioSink`, `IndexedDBAudioStorage`, and `MediaSessionControls`
- `open-tts/ui` — shared React player, settings UI, visualizer, and CodeMirror core
- `open-tts/testing` — `FakeAudioSink` and test store factories

## Development

```bash
pnpm install
pnpm run all
```

Run the standalone web harness with `pnpm web:dev`.

## Releases

Each release tag (`vX.Y.Z`) builds and packs `open-tts-X.Y.Z.tgz` as a GitHub Release asset with build provenance attestation. Consumers install directly from the release tarball URL:

```json
{
  "dependencies": {
    "open-tts": "https://github.com/adrianlyjak/open-tts/releases/download/v0.1.0/open-tts-0.1.0.tgz"
  }
}
```
