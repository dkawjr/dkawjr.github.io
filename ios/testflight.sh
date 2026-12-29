#!/bin/bash
# Run on a Mac signed into Xcode with a team authorized to distribute Our Roots.
set -euo pipefail
umask 077
if [[ $# -ne 2 || ! $1 =~ ^[A-Z0-9]{10}$ || ! $2 =~ ^[1-9][0-9]{0,3}(\.[0-9]{1,2}){0,2}$ ]]; then
  echo "Usage: bash ios/testflight.sh APPLE_TEAM_ID BUILD_NUMBER" >&2
  exit 2
fi
team=$1
build=$2
bundle=${OUR_ROOTS_BUNDLE_ID:-io.github.dkawjr.OurRoots}
if [[ ! $bundle =~ ^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$ ]]; then
  echo "Invalid app bundle ID" >&2
  exit 2
fi
cd "$(dirname "$0")"
if ! command -v xcodebuild >/dev/null; then
  echo "This release needs a Mac with Xcode installed and signed in." >&2
  exit 1
fi
if [[ -f ../family/archive.js ]] && command -v node >/dev/null; then
  node export.cjs
fi
test -s ../family/people.json
out=$(mktemp -d "${TMPDIR:-/tmp}/OurRoots.XXXXXXXX")
echo "Archiving $bundle build $build in $out"
xcodebuild -project OurRoots.xcodeproj -scheme OurRoots -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$out/OurRoots.xcarchive" \
  -allowProvisioningUpdates DEVELOPMENT_TEAM="$team" CODE_SIGN_STYLE=Automatic \
  PRODUCT_BUNDLE_IDENTIFIER="$bundle" CURRENT_PROJECT_VERSION="$build" archive
cat > "$out/export.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>method</key><string>app-store-connect</string>
<key>destination</key><string>upload</string>
<key>teamID</key><string>$team</string>
<key>signingStyle</key><string>automatic</string>
<key>manageAppVersionAndBuildNumber</key><false/>
<key>uploadSymbols</key><true/>
</dict></plist>
PLIST
if ! xcodebuild -exportArchive -archivePath "$out/OurRoots.xcarchive" \
  -exportPath "$out/export" -exportOptionsPlist "$out/export.plist" -allowProvisioningUpdates; then
  echo "Upload failed. Opening the signed archive in Xcode. Check the error above before retrying."
  open "$out/OurRoots.xcarchive"
  exit 1
fi
echo "Upload command completed. Check processing and tester access in App Store Connect."
