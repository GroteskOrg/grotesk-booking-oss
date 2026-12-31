# Grotesk Booking

Try booking one studio appointment from two browsers. The first reservation wins. The second visitor sees the time become unavailable without learning who booked it. The demo uses Svelte, four half-hour slots, English and Ukrainian, and a local Firestore emulator.

## Run locally

Use Node 22.12+, npm and Java 21. From a clean checkout in a POSIX shell:

    npm ci --ignore-scripts
    mkdir -p ~/.cache/firebase/emulators
    curl -fL https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar -o ~/.cache/firebase/emulators/cloud-firestore-emulator-v1.19.8.jar
    npm run demo

The launcher verifies the emulator checksum. Keep the terminal open. Visit http://127.0.0.1:5173 in a normal window and a private window. Try 09:30 in both. The winner can cancel, then the other visitor can reserve it. Reloading preserves the current tab's identity. Closing the tab can lose access to its reservation. Stop the demo with Ctrl+C and restart to clear all slots.

## What the demo protects

Each booking writes a public occupancy flag and a separate owner record in one atomic batch. Firestore rules reject incomplete writes, ownership changes and cancellations by another identity. The browser subscribes to availability and its own bookings. The time conversion functions come from the original scheduling UI.

Mock identities can be impersonated in the emulator. Use synthetic examples only. There is no real sign-in, date selection, messaging, calendar integration or deployment. Both services must run on loopback. No cloud credentials are needed.

## Verify

With the demo stopped and ports 5173 and 8080 free, run:

    npm run build
    npm run test:i18n
    node node_modules/playwright-core/cli.js install chromium --only-shell
    npm run test:rules
    npm audit --audit-level=high

The rules test expects permission denials. It then opens two isolated Chromium sessions to check contention, reload, translation, cancellation and rebooking. On Linux runners add --with-deps to the browser installation command.

## License

[MIT](LICENSE). Dependencies retain their own licenses. See [Security](SECURITY.md) and [Contributing](CONTRIBUTING.md).
