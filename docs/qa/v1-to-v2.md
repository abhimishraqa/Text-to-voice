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
| Why does the app need a visual? | The animation can add to in-app storytelling. My main workflow was to listen to and download narration, and a WAV file contains only audio. A teleprompter would help me review the story during playback. |
| Would it use more Gemini quota or credits? | Generating an AI illustration for each story would add a separate generation request. A teleprompter can use the story text and playback progress already available to the app. |
| Would it take longer? How much longer? | Illustration generation would add another operation. The extra wait would depend on the implementation and model. I did not benchmark it. |
| Was the trade-off worth it? | I chose the audio studio and teleprompter because they help me review narration for any story. Showing the animation only for the Seed Story would resolve the mismatch for other stories but would offer no equivalent playback aid. |

## What changed in V2

V2 replaces the botanical visualizer with a studio monitor and teleprompter. The teleprompter displays the narration text and estimates which part to highlight based on playback progress. V2 also adds a **Clear** button and **Session Voice Takes** for replaying, downloading, and removing earlier Gemini takes during the session.

## Original testing outcome

**Overall V2 result — Pass.** I tested V2 and confirmed it was working before moving on to V3. This result was recorded retrospectively. Individual outcomes for the checks below were not recorded separately.

## Retest plan

| ID | Check | Expected result |
|---|---|---|
| QA-01 | Generate narration for a custom story. | The studio monitor appears and the botanical visualizer is absent. |
| QA-02 | Play two different multi-sentence stories. | The teleprompter shows the text for each take and moves its highlight through the story as playback progresses. |
| QA-03 | Clear the active story text and try generating narration. | The editor clears and the app asks for story text before generating. |
| QA-04 | Generate the same story in three voices, then replay and download an earlier take. | The three takes appear in the session list. The selected take plays and downloads as a WAV. |
