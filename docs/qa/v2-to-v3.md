# Text-to-Voice Studio — V2 to V3 QA Case Study

## What I observed in V2

While testing V2, I noticed that **Curated Hindi / Urdu Fables** always showed the same four starter stories. When I wanted to come back to a story I’d just used, it wasn’t there.

I wanted to see my newest story first and keep the list to four. Adding a fifth story would take the oldest one off the list.

## What changed in V3

In V3, I kept the four starter stories as the defaults and turned that section into **Recent Stories**. When I generate narration or use **Test with Browser Voice**, the story moves to the top. If it’s already in the list, its card moves up and uses the voice and style I just selected.

The list stays in the same browser when I reopen the app. I can use **Restore Defaults** to bring back the four starter stories.

## Original testing outcome

**Original V3 result — Pass.** I tested Recent Stories in V3 and wrote down the overall result later.

**V3 retest result — Pass.** I ran the seven checks below on V3. All seven passed.

Download the [V2 UI preview](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v2/Aawaz-e-Kahaani-V2-preview.html) and [V3 UI preview](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v3/Aawaz-e-Kahaani-V3-preview.html) to compare the two layouts in your browser.

## Retest plan

Download the [V3 Runnable ZIP](https://github.com/abhimishraqa/Text-to-voice/releases/download/snapshot-v3/Text-to-voice-V3-runnable.zip) and follow **Run locally** in its README before running the checks below.

Try `Ek raat ek chhoti train station par ruki. Musafir chai lene utare.` and `Subah nadi ke kinare bachche khel rahe the. Hawa dheere chal rahi thi.` Use **Test with Browser Voice** to exercise the Recent Stories queue without a Gemini key.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-07 | Enter a new story and start Browser Voice. | It appears first in Recent Stories and the previous first entry moves down. | Pass |
| QA-08 | Reopen a saved story, select a different voice, and start Browser Voice again. | The existing card moves to the top and shows the updated voice. Only one card exists for that story. | Pass |
| QA-09 | Reopen the app in the same browser. | The saved stories and their order are retained. | Pass |
| QA-10 | Select **Restore Defaults**. | The four starter stories return. | Pass |
| QA-11 | Restore defaults. Note the oldest two cards, then play two distinct new stories using Browser Voice. | The list stays at four cards. The two new stories appear first and second, and the two oldest starter stories are removed. | Pass |
| QA-12 | Use **Clear**, then try to play Browser Voice with empty input. Compare Recent Stories before and after. | The app requests story text and the queue stays in the same order. | Pass |
| QA-13 | Restore defaults after playing a custom story, then refresh at the same address. | Only the four starter cards remain after refresh. | Pass |
