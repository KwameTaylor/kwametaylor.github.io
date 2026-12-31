#!/bin/sh
# Keeps one issue in step with the weekly link check. GitHub runs this after tests/links.js
# (.github/workflows/links.yml). It needs the gh command, GH_TOKEN, and GH_REPO, which GitHub provides.
#   $GONE names the file links.js writes when a link is gone. No file means nothing is gone.
# - A link is gone and no issue is open: open one.
# - A link is gone and the issue is open: add the new list as a comment.
# - Nothing is gone and the issue is open: say so and close it.
set -eu
TITLE="A link on the site is gone"
open=$(gh issue list --state open --search "\"$TITLE\" in:title" --json number,title --jq ".[] | select(.title == \"$TITLE\") | .number" | head -n 1)
if [ -s "${GONE:-}" ]; then
  if [ -n "$open" ]; then gh issue comment "$open" --body-file "$GONE"
  else gh issue create --title "$TITLE" --body-file "$GONE"
  fi
elif [ -n "$open" ]; then
  gh issue close "$open" --comment "This week's check found every outside link in place."
fi
