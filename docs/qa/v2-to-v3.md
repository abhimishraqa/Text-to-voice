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

| ID | Check | Expected result |
|---|---|---|
| QA-05 | Generate a new story. | It appears first, older entries move down, and the list stays at four items. |
| QA-06 | Reuse a saved story with a different voice or style. | Its card moves to the top without duplication and reflects the latest voice and style. |
| QA-07 | Reopen the app in the same browser. | The saved stories and their order are retained. |
| QA-08 | Select **Restore Defaults**. | The four starter stories return. |
