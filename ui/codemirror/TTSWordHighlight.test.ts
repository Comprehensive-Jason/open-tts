import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EditorView } from "@codemirror/view";
import * as mobx from "mobx";
import {
  AudioSink,
  AudioStore,
  AudioTextChunk,
  DEFAULT_SETTINGS,
  TTSPluginSettings,
} from "open-tts";
import { createWordHighlightExtension } from "./TTSWordHighlight";

const DOC = "Intro. Say **bold** words.";

describe("createWordHighlightExtension", () => {
  let view: EditorView;
  let settings: TTSPluginSettings;
  let sink: { isPlaying: boolean; currentTime: number };
  let player: { activeText: { currentChunk: AudioTextChunk } | null };

  beforeEach(() => {
    vi.useFakeTimers();
    const chunk = new AudioTextChunk({
      rawText: DOC.slice(7),
      start: 7,
      end: DOC.length,
    });
    chunk.setLoaded({
      data: new ArrayBuffer(0),
      format: "mp3",
      wordTimings: [
        { word: "Say", start: 0, end: 1 },
        { word: "bold", start: 1, end: 2 },
        { word: "words", start: 2, end: 3 },
      ],
    });
    chunk.timelineStartSeconds = 10;
    settings = mobx.observable({ ...DEFAULT_SETTINGS });
    sink = mobx.observable({ isPlaying: true, currentTime: 11.5 });
    player = mobx.observable(
      { activeText: { currentChunk: chunk } },
      { activeText: mobx.observable.ref },
    );
    view = new EditorView({
      doc: DOC,
      extensions: createWordHighlightExtension(
        player as unknown as AudioStore,
        sink as unknown as AudioSink,
        settings,
        () => view,
      ),
    });
  });

  afterEach(() => {
    view.destroy();
    vi.useRealTimers();
  });

  const highlighted = (): string | undefined => {
    vi.advanceTimersByTime(50);
    return view.dom.querySelector(".tts-cm-word-now")?.textContent ?? undefined;
  };

  it("follows the audio from word to word", () => {
    expect(highlighted()).toBe("bold");
    mobx.runInAction(() => (sink.currentTime = 12.5));
    expect(highlighted()).toBe("words");
  });

  it("keeps the word but requests no frames while paused", () => {
    mobx.runInAction(() => (sink.isPlaying = false));
    expect(highlighted()).toBe("bold");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clears the word when the text is closed or the setting is turned off", () => {
    mobx.runInAction(() => (sink.isPlaying = false));
    expect(highlighted()).toBe("bold");
    mobx.runInAction(() => (settings.highlightWords = false));
    expect(highlighted()).toBeUndefined();
    mobx.runInAction(() => (settings.highlightWords = true));
    expect(highlighted()).toBe("bold");
    mobx.runInAction(() => (player.activeText = null));
    expect(highlighted()).toBeUndefined();
  });
});
