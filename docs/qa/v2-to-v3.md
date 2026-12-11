# Aawaz-e-Kahaani — V2 to V3 QA Case Study
## Observation and requirement
While reviewing V2, I noticed that the **Curated Hindi / Urdu Fables** section always showed the same four starter stories. I wanted that space to help me reopen recently used stories.
My requirement was to show the newest story first, move older entries down, and remove the oldest entry when the list exceeded four stories.
## What changed in V3
V3 starts with four sample stories and updates **Recent Stories** when I use **Generate Voice** or **Browser Voice**. A new story goes to the top. Reusing an existing story moves its card to the top and updates its voice and style without creating a duplicate.
The list is saved in the same browser so it can be reopened later. **Restore Defaults** brings back the four starter stories.
## Original testing
**Overall result — Pass.** I confirmed retrospectively that the checks related to Recent Stories passed during my original testing.
## Retest plan
Try `Ek raat ek chhoti train station par ruki. Musafir chai lene utare.` and `Subah nadi ke kinare bachche khel rahe the. Hawa dheere chal rahi thi.` Browser Voice can exercise these checks without a Gemini key. Use **Generate Voice** with a key if you also want to retest the Gemini path.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-05 | Generate a new story. | It appears first, older entries move down, and the list stays at four items. | |
| QA-06 | Reuse a saved story with a different voice or style. | Its card moves to the top without duplication and reflects the latest voice and style. | |
| QA-07 | Reopen the app in the same browser. | The saved stories and their order are retained. | |
| QA-08 | Select **Restore Defaults**. | The four starter stories return. | |
| QA-24 | V2 baseline. Enter the train story and start Browser Voice, then look at the curated stories. | The four curated samples remain. The train story does not appear as a card. | |
| QA-25 | V3. Restore defaults. Record the fourth card, then play the train story and a distinct second story using Browser Voice. | The list stays at four cards. The two new stories are first and second, and the oldest default is removed. | |
| QA-26 | V3. Use **Clear**, then try to play Browser Voice with empty input. Compare Recent Stories before and after. | The app requests story text and the queue stays in the same order. | |
| QA-27 | V3. Restore defaults after playing a custom story, then refresh at the same address. | Only the four starter cards remain after refresh. | |
