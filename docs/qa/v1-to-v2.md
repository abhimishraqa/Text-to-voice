# Aawaz-e-Kahaani — V1 to V2 QA Case Study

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

In V2, I swapped the seed-and-plant animation for a studio monitor and a teleprompter. When I play a narration, I can read along as the teleprompter highlights the part of the story I’m roughly at.

I also added a **Clear** button so I could start a new story without deleting the text by hand. **Session Voice Takes** lets me replay, download, or remove earlier Gemini recordings until I refresh or close the page.

## Original testing outcome

**Overall V2 result — Pass.** I tested V2 and confirmed it was working before moving on to V3. This result was recorded retrospectively. Individual outcomes for the checks below were not recorded separately.

## Retest plan

Use the same Roman input in both versions, such as `Ek raat ek chhoti train station par ruki. Musafir chai lene utare.` For a second take, try `Subah nadi ke kinare bachche khel rahe the. Hawa dheere chal rahi thi.` QA-02, QA-04, and QA-23 use Gemini for take playback or WAV checks. QA-01 can be previewed with Browser Voice, then repeated with Gemini. QA-03 and QA-19 to QA-22 can run without a Gemini key.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-01 | Generate narration for a custom story. | The studio monitor appears and the botanical visualizer is absent. | |
| QA-02 | Play two different multi-sentence stories. | The teleprompter shows the text for each take and moves its highlight through the story as playback progresses. | |
| QA-03 | Clear the active story text and try generating narration. | The editor clears and the app asks for story text before generating. | |
| QA-04 | Generate the same story in three voices, then replay and download an earlier take. | The three takes appear in the session list. The selected take plays and downloads as a WAV. | |
| QA-19 | V1 baseline. Play the starter Seed Story with Browser Voice and locate the botanical visualizer. | The seed-and-plant visualizer appears alongside the starter story. | |
| QA-20 | V1 baseline. Replace the starter with the train story and select **Or test with Browser Voice**. | The same botanical visualizer remains visible with the custom story. This reproduces the original observation. | |
| QA-21 | V1 baseline. Enter a Devanagari story, switch to the Devanagari tab, and start Browser Voice. | Playback uses the Devanagari input selected in the editor. | |
| QA-22 | V2. Use **Test with Browser Voice** for the train story, then repeat with the river story above. | The monitor shows the current story each time. The botanical visualizer is absent. | |
| QA-23 | V2. With Gemini configured, generate two takes and remove the older take from **Session Voice Takes**. | The selected older take disappears. The remaining take can still be played and downloaded. | |
