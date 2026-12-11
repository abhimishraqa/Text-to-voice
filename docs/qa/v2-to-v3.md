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

Run these checks in V3. Try `Ek raat ek chhoti train station par ruki. Musafir chai lene utare.` and `Subah nadi ke kinare bachche khel rahe the. Hawa dheere chal rahi thi.` Use **Test with Browser Voice** to exercise the Recent Stories queue without a Gemini key.

| ID | Check | Expected result | Pass/Fail |
|---|---|---|---|
| QA-07 | Enter a new story and start Browser Voice. | It appears first in Recent Stories and the previous first entry moves down. | |
| QA-08 | Reopen a saved story, select a different voice, and start Browser Voice again. | The existing card moves to the top and shows the updated voice. Only one card exists for that story. | |
| QA-09 | Reopen the app in the same browser. | The saved stories and their order are retained. | |
| QA-10 | Select **Restore Defaults**. | The four starter stories return. | |
| QA-11 | Restore defaults. Note the oldest two cards, then play two distinct new stories using Browser Voice. | The list stays at four cards. The two new stories appear first and second, and the two oldest starter stories are removed. | |
| QA-12 | V3. Use **Clear**, then try to play Browser Voice with empty input. Compare Recent Stories before and after. | The app requests story text and the queue stays in the same order. | |
| QA-13 | V3. Restore defaults after playing a custom story, then refresh at the same address. | Only the four starter cards remain after refresh. | |
