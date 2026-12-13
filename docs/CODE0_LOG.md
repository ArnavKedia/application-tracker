# Code0 development log

I used the Code0 VS Code extension as a code explainer, reviewer and test assistant on this project. I treated its answers as untrusted: each one was checked against the source code, the test suite, Thunder Client, Compass or the browser. Where Code0 was wrong, I kept the mistake in this log.

## Activity 1: Understanding the date rules in `checkDates`

- **Task:** understand the date rules in `server/controllers/applicationController.js` and list their edge cases.
- **Prompt given to Code0:** explain `checkDates` in plain language and list its edge cases (null or empty dates, invalid date text, the one-day time zone allowance, an unchanged deadline on edit).
- **First attempt:** Code0 answered that it could not find `checkDates` because no repository was open in the workspace. I opened the project root folder in VS Code and asked again.
- **What Code0 produced:** a plain-language explanation and an edge-case table. It correctly described the two rules (applied date no more than 24 hours ahead; deadline not before yesterday 00:00 UTC unless unchanged on an edit).
- **What I verified myself:** I compared each row of its table with the function. `npm test` passes (31 tests), including the tests for a past deadline, a future applied date and an invalid date value. I also sent a `POST` with a future `appliedDate` in Thunder Client and got a 400 with `errors.appliedDate`.
- **What I corrected:** Code0 said unparseable dates "slip through". That is wrong: `checkDates` skips them, but Mongoose then rejects them (the test "rejects an invalid date value" proves it). It also described the deadline cutoff as "midnight UTC two days ago"; it is yesterday 00:00 UTC.
- **Outcome:** I understand why the API allows one day of slack, and I recorded the consequence as a known limitation in the README.

## Activity 2: Comparing client and server validation

- **Task:** find rules that differ between `client/src/utils/validate.js` and the server (`models/Application.js` plus `checkDates`).
- **Prompt given to Code0:** compare the two files and list matching rules, differing rules and server-only rules.
- **First attempt:** Code0 asked me to provide the files because it could not read them. After reopening the project folder and starting a new chat, it worked.
- **What Code0 produced:** three tables (matching, differing, server-only). It found the future-date and past-deadline differences, the 2048-character link limit on the server only, and that the server trims notes before counting.
- **What I verified myself:** I read both files side by side and confirmed each row. I sent a `POST` with a deadline of yesterday in Thunder Client: the API accepted it (201) while the form rejects it.
- **What I corrected:** Code0 said the notes limit differs "unless `NOTES_MAX === 500`" without reading `constants.js`. It is 500, so the only real difference is trimming.
- **Outcome:** a documented list of client/server differences. The client gives fast feedback and the server is the authority.

## Activity 3: Adding a test for a future `appliedDate` on update

- **Task:** add one test for a gap in `server/tests/api.test.js`.
- **Prompt given to Code0:** add one test inside the existing PUT `describe` block, using `node:test`, `assert`, `api()` and `dateOffset()`, and create its own record first.
- **What Code0 produced:** it chose a real gap (a future `appliedDate` on PUT was untested). Its first answer used Jest syntax and the invalid id `1`. After I gave it the project's conventions, its second draft still had three bugs: it used `test(` instead of `it(`, it called `.toISOString()` on the string returned by `dateOffset()`, and it used `dateOffset(1)`, which the server accepts on purpose.
- **What I changed:** `it(` instead of `test(`, passing `dateOffset(5)` directly, and asserting the 400 status and the exact error message.
- **What I verified myself:** `npm test` went from 31 to 32 passing tests. I commented out the `appliedDate` check in `checkDates`, and the new test failed. After restoring it, the test passed again.
- **Outcome:** one new test that I can explain line by line, and proof that it protects the rule.

## Activity 4: Explaining the `ignore` flag in `useApplications`

- **Task:** understand how the search box avoids showing stale results.
- **Prompt given to Code0:** explain the `ignore` flag, the cleanup function, how it differs from `useDebounce`, and what breaks without it.
- **What Code0 produced:** an explanation using the example of typing "zo" then "zoh" with the first response arriving late. It correctly separated the two protections: the debounce reduces requests, and the flag discards late responses.
- **What I verified myself:** in the browser Network tab (Fetch/XHR) I typed `zoh` quickly and saw a single search request. Typing slowly sent one request per pause, and the list always matched the final text.
- **What I noted:** Code0 said each *render* creates the flag; precisely, each *effect run* does.
- **Outcome:** I can explain why both the debounce and the `ignore` flag are needed.
