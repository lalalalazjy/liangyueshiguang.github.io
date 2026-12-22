# App update setup

## One-time setup for v76

1. Publish this folder at the stable website address used by the app.
2. `config.js` is already set to `https://lalalalazjy.github.io/liangyueshiguang.github.io/latest.json`.
4. Build the first APK that includes this folder's files. Set Android `versionCode` to `76` and `versionName` to `76.0`.
5. Upload the APK to a GitHub Release. Copy the public APK asset URL into `latest.json` as `apkUrl`.
6. Republish `latest.json`. The v76 app will not prompt when the manifest is also v76.

Publish the `latest.json` file at that URL and keep the URL stable; future releases only change its contents.

## Each future release

1. Build the next app version. For version 77, set `appVersion` in `config.js` to `77`, Android `versionCode` to `77`, and `versionName` to `77.0`.
2. Upload the signed APK to a new GitHub Release. Keep the same Android application ID and signing key so users can install it over the existing app.
3. Change `latest.json` to version `77`, update `notes`, and set `apkUrl` to the new APK asset URL.
4. Publish the new app and the updated `latest.json`. Existing v76 apps check the stable manifest URL after startup and show the update dialog if its version is higher.

## Important

- The v76 APK is the first release that can check for updates. Older APKs without this code cannot display this dialog.
- Do not change the stable manifest URL between releases.
- The app waits until after the initial page load and does not wait for the network check to finish. If the check fails or times out, the app continues normally.
- Only the native app checks for APK updates. The website itself continues to load from its deployed website address.
