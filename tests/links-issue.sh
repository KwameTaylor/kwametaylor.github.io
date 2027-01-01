#!/bin/sh
# Keeps one issue in step with the weekly link check. GitHub runs this after tests/links.js
# (.github/workflows/links.yml). It needs the gh command, GH_TOKEN, and GH_REPO, which GitHub provides.
#   $GONE names the file links.js writes when a link is gone. No file means it found none gone.
#   $CHECKED names the file it writes at the end of every complete run: a line for each link, starting
#   with ok, gone, or unsure. No file means the run never finished.
# - A link is gone and no issue is open: open one.
# - A link is gone and the issue is open: add the new list as a comment.
# - Every link the open issue lists now answers, or is no longer on the site: say so and close it.
# - Anything else (the run stopped early, or a site would not say): leave the issue as it is.
# tests/unit.js runs this against a stand-in for gh.
set -eu
TITLE="A link on the site is gone"
if [ ! -s "${CHECKED:-}" ]; then echo "The link check did not finish, so the issue is left as it is."; exit 0; fi
open=$(gh issue list --state open --search "\"$TITLE\" in:title" --json number,title --jq ".[] | select(.title == \"$TITLE\") | .number" | head -n 1)
if [ -s "${GONE:-}" ]; then
  if [ -n "$open" ]; then gh issue comment "$open" --body-file "$GONE"
  else gh issue create --title "$TITLE" --body-file "$GONE"
  fi
elif [ -n "$open" ]; then
  # The addresses the issue lists, one to a line. One that is still unsure this week keeps the issue open.
  listed=$(gh issue view "$open" --json body,comments --jq '.body, .comments[].body' | tr -d '\r' | sed -n 's/^- \(https\{0,1\}:\/\/[^ ]*\).*/\1/p')
  still=$(printf '%s\n' "$listed" | while IFS= read -r url; do
    if [ -n "$url" ] && grep -q -x -F "unsure $url" "$CHECKED"; then printf '%s\n' "$url"; fi
  done)
  if [ -n "$still" ]; then echo "Could not tell whether these are back, so the issue stays open:"; printf '%s\n' "$still"
  else gh issue close "$open" --comment "Every link listed here now answers, or is no longer on the site."
  fi
fi
