# Aawaz-e-Kahaani — V3 to V4 QA Case Study
## What prompted the update
While using V3, I found that the Hinglish-to-Devanagari workflow was not producing the result I expected. I wanted to type Roman Hinglish, get editable Devanagari text for speech, and understand which conversion options could work offline.
I also wanted the exported WAV to work as a video voice-over. Sometimes a line needs to start when a specific event appears on screen. Other times I only want a fixed pause between lines.
## Requirements and implementation
| Requirement | V4 implementation |
|---|---|
| Offline transliteration | **Live Offline Sync**, enabled by default, and **Offline Convert** produce editable Devanagari without a network request. |
| Online transliteration | **Online Smart Convert** offers a second conversion option. The code includes Google Input Tools, a Gemini fallback on the server, and offline fallback on the client. |
| Timestamp for video sync | Preset and custom controls insert a target time like `[00:06]` at the cursor. Gemini WAV generation inserts silence when the audio is still short of that target. |
| Pause for video sync | Preset and custom controls insert a gap like `[pause: 3s]` after the preceding audio. Gemini generation joins the resulting segments into one WAV. |

If rain starts six seconds into a video and the first line ends after 3.5 seconds, a `[00:06]` tag lets the app add 2.5 seconds of silence before the next segment. A `[pause: 3s]` tag instead adds three seconds after the preceding segment finishes. If audio has already passed the timestamp, the app continues without cutting the preceding speech. Browser Voice uses timed waits, so its playback timing needs a separate check.

V4 also adds a Devanagari speech preference, is designed to preserve timing tags during conversion, and passes Roman and Devanagari text separately into Recent Stories.
## Retest plan

Run these checks in V4. For timing checks, start with `Aaj mausam achha hai. [00:06] Phir baarish hui. [pause: 2.5s] Hum ghar gaye.` QA-19, QA-20, QA-21, and QA-23 require Gemini for WAV checks. Start QA-17 and QA-22 with Browser Voice, then repeat with Gemini if available. QA-15 uses internet access for the online path and repeats the check with the online service unavailable.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-14 | Disconnect the network after loading the app. Try live and manual offline conversion. | Both convert Roman Hinglish to editable Devanagari without a network request. | |
| QA-15 | Use online conversion on Hindi and Urdu words with tricky spellings. Repeat with the online service unavailable. | Assess the result against known spellings. Check that fallback still provides editable output if the online paths fail. | |
| QA-16 | Convert mixed-script text with punctuation, line breaks, `[00:06]`, and `[pause: 2.5s]` in both modes. | Tags keep their values and order. Review surrounding punctuation and formatting. | |
| QA-17 | Enter distinct Roman and Devanagari lines. From the Roman tab, toggle the Devanagari voice preference and play each setting using Browser Voice. Repeat in Gemini if configured. | With the preference on, speech uses the Devanagari line. With it off, speech uses the Roman line. Record pronunciation separately. | |
| QA-18 | Insert preset and custom times and pauses in the middle of a story. | Controls insert the requested tag at the cursor. | |
| QA-19 | Generate a Gemini WAV where the first line finishes before `[00:06]`. Inspect the waveform. | Silence fills the gap to the target. Measure audible onset separately from segment placement. | |
| QA-20 | Repeat with the first line still speaking at six seconds. | The first line plays in full and the following segment starts after it. Record the missed target. | |
| QA-21 | Insert `[pause: 2.5s]` and compare the WAV with Browser Voice playback. | The WAV includes the requested inserted silence. Measure browser timing separately. | |
| QA-22 | Play a story with distinct Roman and Devanagari text using Browser Voice. Refresh and reopen the story from Recent Stories. | The Roman and Devanagari editors each show their original text. | |
| QA-23 | Generate a story without timing tags, then replay and download it. | Standard narration, playback, and WAV download work. | |
| QA-24 | V4. Turn off **Live Offline Sync**, edit the Roman text, and select **Offline Convert**. | The edit waits for manual conversion. The button produces editable Devanagari from the updated Roman input. | |
| QA-25 | V4. Use **Clear**, then select **Generate Voice** with both fields empty. | The app requests story text without attempting narration. | |

The observations and requirements come from my original notes. The implementation details come from source review. Runtime results for the checks above are pending.
