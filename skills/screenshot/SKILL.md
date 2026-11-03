---
name: screenshot
description: >-
  Screenshots of web pages and app screens. Use when capturing a page as a PNG
  for a report, a review or a visual check, or comparing a UI with a reference.
---

# Screenshot

Capture with `scripts/screenshot.mjs` beside this file. It runs headless Chromium, writes one PNG, prints its absolute path and exits. Every run ends: exit 0 with a file, or a non-zero exit with the failed step on stderr, and a hard 30-second limit by default.

The Cursor IDE browser's capture calls (`browser_take_screenshot`, and `browser_cdp` with `Page.captureScreenshot`) can block a subagent forever. Click through a flow in the IDE browser when that helps you understand it, and take every capture with the script.

## Steps

1. **Commit first.** When the screenshot checks work in a git repo, commit that work before the first capture. Done when `git status` shows none of the task's changes.
2. **Sign in** when the page needs a session. Log in with `curl` into a cookie jar:

   ```bash
   curl -c /tmp/screenshot-jar -H 'content-type: application/json' -d '<credentials>' <origin>/<login endpoint>
   ```

   Read the app's login handler for the endpoint and body. Use the same host in the login and the capture URL, since `127.0.0.1` and `localhost` keep separate cookies. Done when the jar holds a cookie for that host.
3. **Capture** one PNG per screen, running the script outside the shell sandbox (in Cursor, `required_permissions: ["all"]`), since inside it Chromium aborts and `localhost` is unreachable:

   ```bash
   node <this skill>/scripts/screenshot.mjs <url> <out.png> --size 430x932 --cookie-jar /tmp/screenshot-jar
   ```

   `--help` lists every option. For a state behind a click, pass `--eval "document.querySelector('<selector>').click()"` and `--wait-for '<selector of what opens>'`. Put PNGs in a gitignored folder or under `/tmp`. Done when the script prints the path.
4. **Look at the PNG** with the Read tool. Done when it shows the target state, not a login page, a spinner or an empty shell. `landed on <url>` on stderr means a redirect, usually a missing session or a host mismatch.
5. **Show it.** Embed each PNG in the reply as `![<screen>](<absolute path>)`, and list the paths in any written report.

## Failures

The stderr line names the step that failed. Change what that step depends on (URL, selector, `--eval` code, cookie jar) before the next run, because an unchanged rerun fails the same way.

- Exit 77, `inside the Cursor sandbox`: rerun the same command outside the sandbox.
- `timed out … waiting for network requests to finish`: the page holds a request open (polling, server-sent events). Pass `--idle 0 --wait-for '<selector>'`.
- `timed out … waiting for <selector>`: the element never appeared. Capture without `--wait-for` and read that PNG to see what rendered instead.
- `no cookies for <host>`: the login failed or used the other host. Check the `curl` status code.
