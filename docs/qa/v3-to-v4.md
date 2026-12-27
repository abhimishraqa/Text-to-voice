# Text-to-Voice Studio — V3 to V4 QA Case Study

## What I observed in V3

When I used V3, I wanted to type a story in Hinglish and get editable Devanagari text before generating narration. The conversion didn’t give me the result I expected, and I wanted to know what I could do without an internet connection.

I also wanted to use the exported WAV as a voice-over. For some lines, I needed the narration to start when something happened on screen. For others, I just needed a fixed pause.

## What changed in V4

| What I needed | How V4 handles it |
|---|---|
| Convert Hinglish offline | **Live Offline Sync** is on by default. I can also use **Offline Convert** to get editable Devanagari without a network request. |
| Convert Hinglish online | **Online Smart Convert** tries Google Input Tools, with Gemini and offline conversion as fallbacks. |
| Start a line at a specific time | I can insert a timestamp like `[00:06]` at the cursor. When Gemini exports the WAV, the app fills any gap before that time with silence. |
| Add a fixed pause | I can insert a tag like `[pause: 3s]` at the cursor. The exported WAV includes the pause between the narration segments. |

For example, if a line ends at 3.5 seconds and the next line has a `[00:06]` tag, the app adds 2.5 seconds of silence. If the first line is still playing at six seconds, it finishes before the next line starts. Browser Voice uses timed waits, so I check its timing separately from the WAV.

I can also choose Devanagari for narration. The conversion is designed to keep timing tags intact, and Recent Stories saves the Roman and Devanagari text separately.

## Testing outcome

I documented the changes from my notes and a source review.

**V4 retest result — 10 passed, 2 failed.** I ran all twelve checks below on V4.

## Retest plan

Download the [V4 Runnable ZIP](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v4/Text-to-voice-V4-runnable.zip) and follow **Run locally** in its README before running the checks below.

For timing checks, start with `Aaj mausam achha hai. [00:06] Phir baarish hui. [pause: 2.5s] Hum ghar gaye.` QA-19, QA-20, QA-21, and QA-23 require Gemini for WAV checks. Start QA-17 and QA-22 with Browser Voice, then repeat with Gemini if available. QA-15 uses internet access for the online path and repeats the check with the online service unavailable.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-14 | Disconnect the network after loading the app. Try live and manual offline conversion. | Both convert Roman Hinglish to editable Devanagari without a network request. | Pass |
| QA-15 | Use online conversion on Hindi and Urdu words with tricky spellings. Repeat with the online service unavailable. | Assess the result against known spellings. Check that fallback still provides editable output if the online paths fail. | Pass |
| QA-16 | Convert mixed-script text with punctuation, line breaks, `[00:06]`, and `[pause: 2.5s]` in both modes. | Tags keep their values and order. Review surrounding punctuation and formatting. | Pass |
| QA-17 | Enter distinct Roman and Devanagari lines. From the Roman tab, toggle the Devanagari voice preference and play each setting using Browser Voice. Repeat in Gemini if configured. | With the preference on, speech uses the Devanagari line. With it off, speech uses the Roman line. Record pronunciation separately. | Pass |
| QA-18 | Insert preset and custom times and pauses in the middle of a story. | Controls insert the requested tag at the cursor. | Pass |
| QA-19 | Generate a Gemini WAV where the first line finishes before `[00:06]`. Inspect the waveform. | Silence fills the gap to the target. Measure audible onset separately from segment placement. | Fail |
| QA-20 | Repeat with the first line still speaking at six seconds. | The first line plays in full and the following segment starts after it. Record the missed target. | Pass |
| QA-21 | Insert `[pause: 2.5s]` and compare the WAV with Browser Voice playback. | The WAV includes the requested inserted silence. Measure browser timing separately. | Fail |
| QA-22 | Play a story with distinct Roman and Devanagari text using Browser Voice. Refresh and reopen the story from Recent Stories. | The Roman and Devanagari editors each show their original text. | Pass |
| QA-23 | Generate a story without timing tags, then replay and download it. | Standard narration, playback, and WAV download work. | Pass |
| QA-24 | V4. Turn off **Live Offline Sync**, edit the Roman text, and select **Offline Convert**. | The edit waits for manual conversion. The button produces editable Devanagari from the updated Roman input. | Pass |
| QA-25 | V4. Use **Clear**, then select **Generate Voice** with both fields empty. | The app requests story text without attempting narration. | Pass |

### Notes on failed checks

- **QA-19:** The waveform didn’t behave as expected during the timestamp check.
- **QA-21:** The exported WAV and Browser Voice playback behaved differently during the pause check.
