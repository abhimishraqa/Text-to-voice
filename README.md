# Text-to-Voice Studio | Text-to-Speech QA Case Study

An AI-assisted text-to-speech studio and QA portfolio project. I used AI to build the first version, then tested the app myself, reported issues and workflow gaps, and turned my findings into prompts and requirements for later versions.

[Download the V4 Runnable ZIP](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v4/Text-to-voice-V4-runnable.zip) to try the latest build, then follow [Run locally](#run-locally). [Browse all four version releases](https://github.com/abhimishraqa/Text-to-voice/releases).

## Featured QA example

When I generated narration for a custom story in V1, the app still showed the seed-and-plant animation from the starter story. I compared three options and asked AI to replace the animation with a studio monitor and a teleprompter. V2’s teleprompter follows the text of the current narration, including custom stories. The [V1 → V2 case study](docs/qa/v1-to-v2.md) explains the trade-offs behind that decision.

## QA case studies

Each case study covers what I observed, why I chose the change, and how I tested it.

- [V1 → V2 · Replace a fixed animation with a teleprompter](docs/qa/v1-to-v2.md). I tested how the studio monitor and teleprompter handle custom stories, along with empty input and replaying or downloading earlier takes. **6 of 6 retests passed.**
- [V2 → V3 · Turn fixed samples into Recent Stories](docs/qa/v2-to-v3.md). I tested story order, duplicate handling, browser persistence, and restoring the starter stories. **7 of 7 retests passed.**
- [V3 → V4 · Add transliteration and voice-over timing](docs/qa/v3-to-v4.md). I tested Hinglish-to-Devanagari conversion, timestamp and pause controls, and WAV export. **10 of 12 retests passed.** The two failed checks involved waveform behavior and a difference between WAV and Browser Voice playback during the pause check. [See the failure notes](docs/qa/v3-to-v4.md#notes-on-failed-checks).

## What the studio does

- Write or paste a story in Roman script or Devanagari and choose a voice and narration style.
- Follow the narration in a teleprompter, replay earlier Gemini takes from the same session, and download Gemini-generated audio as a WAV file.
- Reopen up to four recent stories in the same browser or restore the starter samples.
- Convert Roman Hinglish to editable Devanagari and add timestamp or pause tags for video voice-overs.

## Run locally

1. Install Node.js 22.12 or later in the Node 22 series with npm.
2. Download and extract the [V4 Runnable ZIP](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v4/Text-to-voice-V4-runnable.zip). Open a terminal in the extracted folder containing `package.json` and `package-lock.json`.
3. Install the locked dependencies.

   ```bash
   npm ci
   ```

4. For Gemini narration and WAV downloads, create a `.env` file next to `package.json` and add your own API key.

   ```dotenv
   GEMINI_API_KEY=your_api_key_here
   ```

   Keep your API key private. For Browser Voice, skip this step.

5. Start the app and open [localhost:3000](http://localhost:3000).

   ```bash
   npm run dev
   ```

> **Windows PowerShell:** If PowerShell blocks `npm.ps1`, use `npm.cmd ci` and `npm.cmd run dev`.

## About the Project

Text-to-Voice Studio turns Hindi and Hinglish stories into narration. I built it to prepare voice-overs and used each version to practice testing and refining an AI-assisted application.

For online narration, the app uses Gemini with your own API key and lets you download the result as a WAV file. If the app is running locally and your browser has access to a speech voice installed on your device, you can use **Browser Voice** to listen in the app without an internet connection or a Gemini API key. Voice availability and pronunciation depend on your browser and device.

V4 also lets you convert Roman Hinglish to editable Devanagari offline and add timestamps or pauses to a script. Browser Voice uses timed waits during playback. For an exportable voice-over, the Gemini workflow combines the narration and pauses into a single WAV file.

## Planned for V5

- **Browser Voice download** — Explore a way to save narration played through Browser Voice as an audio file.
- **MP3 export** — Add an MP3 download option alongside WAV.
- **Devanagari to Roman Hinglish auto-sync** — Update the Roman Hinglish output as the user edits Devanagari text.
- **Audio waveform playback** — Make the waveform reflect the actual narration audio during playback.
