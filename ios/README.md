# Our Roots for iPhone

Open OurRoots.xcodeproj in Xcode on a Mac. Keep the adjacent family directory. Run on an iOS 16 or newer simulator. No server key is bundled in this project.

The directory ships with a snapshot and checks the published family/people.json whenever it becomes active. Pull down for a manual refresh. Profile sharing uses links to the live tree. Stories and contributions open in Safari’s in-app viewer. The family form handles submissions separately. Nothing is submitted automatically by the iPhone app.

## Preparing a TestFlight build

1. In Xcode Settings, sign into your Apple Developer Program account. In Signing & Capabilities select your team. Use the registered bundle ID for the app. The default is io.github.dkawjr.OurRoots.
2. In App Store Connect create the iOS app using that same ID if it does not yet exist. Confirm the app name is available. Set the target build number higher than any previous upload.
3. Select Any iOS Device, then Product → Archive. In Organizer choose Distribute App → App Store Connect → Upload. Keep private keys and credentials out of GitHub.
4. Once Apple finishes processing, add the build to an internal group in TestFlight. For family members outside the team, complete the beta details and submit for external beta review, then enable a public invite link or invite testers individually. Builds expire after 90 days.

When profiles change run `node ios/export.cjs` from the repository root and commit family/people.json alongside family/archive.js. Website changes and profile refreshes are independent of native app releases.

### Upload from a signed-in Mac

Once steps 1 and 2 are complete, you can replace step 3 with the command below. Use a current Xcode release with the iOS SDK Apple requires for uploads. From the repository root, replace the sample team ID and build number with your own. The full checkout also requires Node.js to refresh the bundled profiles.

```sh
bash ios/testflight.sh ABCDE12345 2
```

This command uploads to App Store Connect using automatic signing. It may update provisioning profiles. If your registered bundle ID differs, set the OUR_ROOTS_BUNDLE_ID environment variable to the registered value before running it. Use the same bundle ID on subsequent releases. After upload, follow step 4 to make the processed build available to testers. The GitHub simulator check only compiles the app.

### First upload shortcut

On the Mac with Xcode signed in, run `bash ios/Upload.command`. The launcher suggests a team when exactly one team ID appears in local signing certificate labels. Check the displayed ID before continuing. If needed, set OUR_ROOTS_TEAM_ID to override it. The default build number is 1. For subsequent uploads set OUR_ROOTS_BUILD to a higher number. If export fails, the launcher opens the signed archive for troubleshooting in Xcode Organizer. Check for an existing app record before creating one. The launcher can use the committed people.json without Node.
