# Aawaz-e-Kahaani — AI-Assisted QA Portfolio Project

I built the first version of this text-to-speech studio with AI, then tested it myself. I identified issues and workflow gaps, described the behavior I expected, and used those findings to prompt AI-assisted changes. Across four versions, I replaced a visual that did not fit custom stories, turned a static sample list into Recent Stories, and added tools for preparing Hindi voice-overs.

## QA case studies

Start here to see what I observed, what I asked AI to change, and how each update was tested or will be retested.

- [V1 → V2 · From a fixed animation to a usable playback view](docs/qa/v1-to-v2.md). Testing a custom story still showed the same seed animation. I compared three options and chose a studio monitor and teleprompter that follows the current narration.
- [V2 → V3 · From fixed samples to Recent Stories](docs/qa/v2-to-v3.md). I defined how the four slots should behave when a story is generated, reused, or reopened, and tested ordering, duplicate handling, persistence, and restoring the defaults.
- [V3 → V4 · Transliteration and voice-over timing](docs/qa/v3-to-v4.md). I turned two workflow problems into four requirements covering offline and online Hinglish-to-Devanagari conversion, timestamps, and pauses. The build passed and runtime retests are pending.

[Browse the four GitHub releases](https://github.com/abhimishraqa/Text-to-voice/releases) to see how the application evolved from V1 to V4.

## What the studio does

- Write or paste a story in Roman script or Devanagari and choose a voice and narration style.
- Generate narration with Gemini, follow it in the teleprompter, and download audio as a WAV. Replay, download, or remove earlier Gemini takes during the current session.
- Try built-in browser speech. Available voices depend on your browser and device.
- Reopen up to four recent stories in the same browser or restore the starter samples.
- Convert Roman Hinglish to editable Devanagari and add timestamp or pause tags for a video voice-over.

## Run locally

You’ll need Node.js and npm. For Gemini narration, you’ll also need a Gemini API key.

1. In the project folder, install the dependencies.

   ```bash
   npm install
   ```

2. Create a `.env` file in the project folder and add your API key.

   ```dotenv
   GEMINI_API_KEY=your_api_key_here
   ```

   Keep your API key private and leave `.env` out of Git.

3. Start the app.

   ```bash
   npm run dev
   ```

4. Open [localhost:3000](http://localhost:3000) in your browser.
