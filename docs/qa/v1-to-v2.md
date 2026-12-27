# Text-to-Voice Studio — V1 to V2 QA Case Study

## What I observed in V1

While testing V1, I entered a new story and generated narration. The app still showed the same seed-and-plant animation. That made me question what the animation added when I was working on a different story.

## Options I considered

1. Replace the botanical visualizer with an audio studio and a teleprompter that follows the current story.
2. Generate an AI scene or illustration based on each story.
3. Show the botanical visualizer only when the Seed Story is selected.

## How I chose the change

| Question | What I considered |
|---|---|
| Why does the app need a visual? | An illustration could help someone picture the scene as they listened in the app. I mainly used the studio to listen back to narration and download it as a WAV. A teleprompter would help me follow the current story while the audio played. |
| Would it use more Gemini quota or credits? | Each AI illustration would need an image generation request on top of the narration request. That would use image-generation quota and could add cost. The teleprompter could use the story text and playback progress the app already had, without an extra AI request. |
| Would it take longer? How much longer? | Generating an image would take extra time. How much it delayed playback would depend on the model and whether the app waited for the image before playing the audio. I did not measure the delay. |
| Was the trade-off worth it? | An illustration would add generation time and potential cost for something that only appeared in the app. Showing the botanical visualizer only for the Seed Story would fix the mismatch, but would leave other stories without a visual for following playback. I chose the studio monitor and teleprompter because they helped me review any story before downloading the audio. |

## What changed in V2

In V2, I swapped the seed-and-plant animation for a studio monitor and a teleprompter. As the audio plays, the teleprompter highlights roughly where I am in the story, so I can read along.

I also added a **Clear** button so I could start a new story without deleting the text by hand. **Session Voice Takes** lets me replay, download, or remove earlier Gemini recordings until I refresh or close the page.

## Original testing outcome

**Original V2 result — Pass.** I tested V2 before moving on to V3. I wrote down the overall result later. I didn’t record a result for each check during that first run.

**V2 retest result — Pass.** I reran the six checks below on V2. All six passed.

Download the [V1 UI preview](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v1/Aawaz-e-Kahaani-V1-preview.html) and [V2 UI preview](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v2/Aawaz-e-Kahaani-V2-preview.html) to compare the two layouts in your browser.

## Retest plan

Download the [V2 Runnable ZIP](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v2/Text-to-voice-V2-runnable.zip) and follow **Run locally** in its README before running the checks below.

Use `Ek raat ek chhoti train station par ruki. Musafir chai lene utare.` and `Subah nadi ke kinare bachche khel rahe the. Hawa dheere chal rahi thi.` QA-01, QA-02, QA-04, and QA-06 require a Gemini API key. QA-03 and QA-05 can run without one.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-01 | Generate narration for a custom story. | The studio monitor appears and the botanical visualizer is absent. | Pass |
| QA-02 | Play two different multi-sentence stories. | The teleprompter shows the text for each take and moves its highlight through the story as playback progresses. | Pass |
| QA-03 | Clear the active story text and try generating narration. | The editor clears and the app asks for story text before generating. | Pass |
| QA-04 | Generate the same story in three voices, then replay and download an earlier take. | The three takes appear in the session list. The selected take plays and downloads as a WAV. | Pass |
| QA-05 | Select **Test with Browser Voice** with the train story in the editor. Replace it with the river story and start Browser Voice again. | The teleprompter switches to the river story. The botanical visualizer is absent. | Pass |
| QA-06 | V2. With Gemini configured, generate two takes and remove the older take from **Session Voice Takes**. | The selected older take disappears. The remaining take can still be played and downloaded. | Pass |
