# Project Instructions

When working on this project (`FacebookManager`), please adhere to the following rules at all times:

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
