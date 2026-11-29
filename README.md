# Aawaz-e-Kahaani — Voice Studio

A web app that turns written stories into spoken audio. You can write or paste a story in Roman script or Devanagari, choose a voice and narration style, and listen to the result.

## What you can do

- Start with a sample story or enter your own text.
- Generate narration with Gemini and download it as a WAV file.
- Follow your story in the studio teleprompter while audio plays.
- Replay, download, or remove generated Gemini takes during the current session.
- Try your browser’s built-in speech as an alternative. Available voices depend on your browser and device.
- Reopen your four most recent stories in the same browser, or restore the starter samples.
- Convert Roman Hinglish to editable Devanagari using offline or online conversion.
- Add timestamps and pauses to prepare narration for a video voice-over.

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

## About the project

This is V4 of an AI-assisted project I’m using to practice software testing. The case studies cover the [V1 to V2 studio changes](docs/qa/v1-to-v2.md), [V2 to V3 Recent Stories update](docs/qa/v2-to-v3.md), and [V3 to V4 transliteration and voice-over timing](docs/qa/v3-to-v4.md).
