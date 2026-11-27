#!/usr/bin/env bash
# Creates the folder for a new week and registers its targets in Package.swift.
#
# Usage, from the repo root:
#   ./scripts/new-week.sh 04
#
# It creates weeks/week-04/ with README.md, notes.md, Sources/Week04.swift and
# Tests/Week04Tests.swift, and adds Week04 and Week04Tests to Package.swift.

set -euo pipefail

if [[ $# -ne 1 || ! "$1" =~ ^[0-9]{2}$ ]]; then
  echo "Usage: ./scripts/new-week.sh NN   (two digits, for example 04)"
  exit 1
fi

week="$1"
folder="weeks/week-$week"
target="Week$week"

if [[ ! -f Package.swift ]]; then
  echo "Run this from the repo root (where Package.swift is)."
  exit 1
fi

if [[ -d "$folder" ]]; then
  echo "$folder already exists. Nothing changed."
  exit 1
fi

mkdir -p "$folder/Sources" "$folder/Tests"
sed "s/Week NN/Week $week/" templates/week-readme-template.md > "$folder/README.md"
sed "s/Week NN/Week $week/" templates/notes-template.md > "$folder/notes.md"
printf '// Week %s exercises. Write them by hand.\n' "$week" > "$folder/Sources/$target.swift"
printf '// Week %s tests. Use Swift Testing: import Testing, @Test, #expect.\n' "$week" > "$folder/Tests/${target}Tests.swift"

# Insert the two target lines right before the "// New week:" comment.
awk -v t="$target" -v f="$folder" '
  /\/\/ New week:/ && !done {
    print "        .target(name: \"" t "\", path: \"" f "/Sources\"),"
    print "        .testTarget(name: \"" t "Tests\", dependencies: [\"" t "\"], path: \"" f "/Tests\"),"
    print ""
    done = 1
  }
  { print }
' Package.swift > Package.swift.tmp && mv Package.swift.tmp Package.swift

echo "Created $folder and added $target to Package.swift."
echo "Next: fill in $folder/README.md, then run: swift build"
