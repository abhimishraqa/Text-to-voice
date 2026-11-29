# Aawaz-e-Kahaani — Voice Studio

An AI-assisted text-to-speech studio and QA portfolio project. I used AI to build the first version, then tested the app myself, reported issues and workflow gaps, and turned my findings into prompts and requirements for later versions.

## Featured QA example

When I generated narration for a custom story in V1, the app still showed the seed-and-plant animation from the starter story. I compared three options and asked AI to replace the animation with a studio monitor and a teleprompter. V2’s teleprompter follows the text of the current narration, including custom stories. The [V1 → V2 case study](docs/qa/v1-to-v2.md) explains the trade-offs behind that decision.

## QA case studies

Read these case studies to see what I observed, what I asked AI to change, and how I tested each update or planned its retest.

- [V1 → V2 · Replace a fixed animation with a teleprompter](docs/qa/v1-to-v2.md). I questioned whether the animation helped someone preview and export a voice-over, then defined what the replacement should do.
- [V2 → V3 · Turn fixed samples into Recent Stories](docs/qa/v2-to-v3.md). My requirement in brief was to keep the latest four stories and move a story to the top if I generated it again, without adding a duplicate. I tested ordering, duplicate handling, browser persistence, and restoring the default samples.
- [V3 → V4 · Add transliteration and voice-over timing](docs/qa/v3-to-v4.md). I specified offline and online Hinglish-to-Devanagari conversion, timestamps for scene changes, and pauses between lines. The build passed. Runtime retests are pending.

[Explore the four version releases on GitHub](https://github.com/abhimishraqa/Text-to-voice/releases).

## What the studio does

- Write or paste a story in Roman script or Devanagari and choose a voice and narration style.
- Follow the narration in a teleprompter, replay earlier Gemini takes from the same session, and download Gemini-generated audio as a WAV file.
- Reopen up to four recent stories in the same browser or restore the starter samples.
- Convert Roman Hinglish to editable Devanagari and add timestamp or pause tags for video voice-overs.

## Run locally

You’ll need Node.js and npm. For Gemini narration, you’ll also need a Gemini API key.

1. In the project folder, install the dependencies.

   ```bash
   npm install
   ```

2. For Gemini narration, create a `.env` file in the project folder and add your API key.

   ```dotenv
   GEMINI_API_KEY=your_api_key_here
   ```

   Keep your API key private and leave `.env` out of Git.

3. Start the app.

   ```bash
   npm run dev
   ```

4. Open [localhost:3000](http://localhost:3000) in your browser.

> **Windows PowerShell note:** If PowerShell reports that `npm.ps1` cannot run because scripts are disabled, use `npm.cmd install` to install dependencies and `npm.cmd run dev` to start the app. You can leave your PowerShell execution policy as it is.

## About the Project

Aawaz-e-Kahaani is a voice studio for turning Hindi and Hinglish stories into narration. I built it to prepare voice-overs and used each version to practice testing and refining an AI-assisted application.

For online narration, the app uses Gemini with your own API key and lets you download the result as a WAV file. If the app is running locally and your browser has access to a speech voice installed on your device, you can use **Browser Voice** to listen in the app without an internet connection or a Gemini API key. Voice availability and pronunciation depend on your browser and device.

V4 also lets you convert Roman Hinglish to editable Devanagari offline and add timestamps or pauses to a script. Browser Voice uses timed waits during playback. For an exportable voice-over, the Gemini workflow combines the narration and pauses into a single WAV file.

## Planned for V5

- **Browser Voice download** — Explore a way to save narration played through Browser Voice as an audio file.
- **MP3 export** — Add an MP3 download option alongside WAV.
- **Devanagari to Roman Hinglish auto-sync** — Update the Roman Hinglish output as the user edits Devanagari text.
- **Audio waveform playback** — Make the waveform reflect the actual narration audio during playback.
