# Project Instructions

When working on this project (`FacebookManager`), please adhere to the following rules at all times:

## 0. Purpose and Privacy Scope
- This extension is for the owner's personal Facebook account only and is not intended for public distribution or Chrome Web Store publication.
- Facebook data accessed by the extension (including account identifiers, cookies, and relationship data) must be used only to provide the owner's requested local management workflow.
- Do not transmit, share, sell, or expose Facebook data to third parties. Avoid adding remote analytics, telemetry, or external API calls unless the owner explicitly requests them.
- Request and retain only the Chrome permissions and locally stored data required for the implemented feature. Clearly document any permission that reads Facebook account data.

## 1. Chrome Extension Manifest V3
- Always use **Manifest V3** APIs and patterns (e.g., Service Workers instead of Background Pages).
- Use `chrome.runtime`, `chrome.storage`, `chrome.scripting`, etc., correctly as defined in Manifest V3.
- No Manifest V2 deprecated features (e.g., `browser_action`, `chrome.extension.getBackgroundPage()`).

## 2. Strict TypeScript
- Write **Strict TypeScript** code.
- Avoid using `any`. Define proper `interface` or `type` for all variables, parameters, and API responses.
- Ensure all DOM elements are properly checked for `null` before interacting with them.

## 3. Error Handling
- Always include robust error handling in the logic.
- Use `try...catch` blocks for all asynchronous operations (`async/await` and `fetch`).
- Provide meaningful `console.error` or `console.warn` logs when errors occur to make debugging easier.
- Handle unexpected API responses, missing DOM elements, and permission errors gracefully without crashing the extension.

## 4. Rules:

1. Never rewrite large files unless necessary.
2. Preserve existing architecture.
3. Prefer extending current modules over creating new ones.
4. Before modifying any file, explain:
   - why the file should change,
   - what the impact is,
   - what dependencies are affected.
5. Make the smallest possible change.
6. Keep commits logically separated.
7. Avoid introducing new dependencies unless explicitly requested.
8. Follow the project's existing coding style and naming conventions.
9. If requirements are ambiguous, stop and explain the tradeoffs instead of guessing.
10. After every completed task, provide:
    - files changed,
    - rationale,
    - potential risks,
    - suggested next step.

Never skip the analysis phase.
