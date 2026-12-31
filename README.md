# Grotesk Booking

A small bilingual Svelte studio scheduler for learning slot selection and testing Firestore access rules locally. The interface keeps reservations in memory. The separate emulator suite exercises synthetic identities and database conflicts. No customer accounts, external SMS, calendar integration, real dates or deployment credentials are required.

## Try the demo

Install Node 22.12+ and npm. In a clean checkout run:

    npm ci --ignore-scripts
    npm run dev -- --host 127.0.0.1

Open the local URL, switch between Ukrainian and English, reserve 09:30 and verify that it becomes unavailable. Reset or reload to start again. Tabs do not share reservations. The time conversion helpers come from the original scheduling UI. The four-slot interface and restricted rules are specific to this example.

## Verify

Run `npm run build` for dist and `npm run test:i18n` for key parity, time conversion and schedule assertions. For `npm run test:rules`, install Java 21 and place the Firestore emulator at the path below. Use a free loopback port 8080.

    mkdir -p ~/.cache/firebase/emulators
    curl -fL https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.19.8.jar -o ~/.cache/firebase/emulators/cloud-firestore-emulator-v1.19.8.jar
    npm run test:rules

The launcher checks the SHA-256 digest before starting Java. Expected permission denials appear in the test log. Two callers race for one document. Only the owner can read it. Updates and deletions are denied. The rules are limited to a single synthetic session and do not support production use.

## Status

Development preview. Licensed under [MIT](LICENSE). Dependencies retain their own licenses. Review SECURITY.md before testing and CONTRIBUTING.md before submitting a change.
