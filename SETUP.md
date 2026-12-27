# Run CareLink

    npx create-expo-app@latest carelink --template blank-typescript
    cd carelink
    npx expo install expo-image expo-font expo-status-bar react-native-safe-area-context @expo-google-fonts/plus-jakarta-sans

Copy `App.tsx`, `src/` and `scripts/` from this zip into the project (replace App.tsx), then:

    node scripts/get-assets.js
    npx expo start

Scan the QR code with Expo Go. Run the asset script before 31 December 2026.
