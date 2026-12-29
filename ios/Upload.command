#!/bin/bash
# Start a signed Our Roots upload from the Mac that has your Xcode account.
set -euo pipefail
cd "$(dirname "$0")"
if ! xcodebuild -version >/dev/null 2>&1; then
  echo 'Install Xcode and select it in Xcode > Settings > Locations > Command Line Tools.'
  exit 1
fi
team=${OUR_ROOTS_TEAM_ID:-}
if [[ -z "$team" ]]; then
  # Read only the team identifiers in public signing certificate labels.
  teams=$(security find-identity -v -p codesigning |
    sed -nE 's/.*"(Apple Development|Apple Distribution|iPhone Developer|iPhone Distribution): .*\(([A-Z0-9]{10})\)".*/\2/p' | sort -u) || teams=''
  if [[ "$teams" =~ ^[A-Z0-9]{10}$ ]]; then
    team=$teams
  else
    echo 'Choose the paid Apple Developer team for Our Roots.'
    if [[ -n "$teams" ]]; then printf '%s\n' "$teams"; fi
    echo 'Team ID is listed at developer.apple.com/account under Membership details.'
    read -r -p 'Team ID (10 characters): ' team
  fi
fi
echo "Our Roots • Team $team • ${OUR_ROOTS_BUNDLE_ID:-io.github.dkawjr.OurRoots}"
echo 'This uploads to App Store Connect. It does not release to the App Store.'
echo 'If the app record is missing, use Xcode Organizer to create it after archiving.'
read -r -p 'Press Return to continue or type q to quit: ' reply
[[ -z "$reply" ]] || exit 0
bash testflight.sh "$team" "${OUR_ROOTS_BUILD:-1}"
