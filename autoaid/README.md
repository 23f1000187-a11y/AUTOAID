# AutoAid

A cross-platform mobile app to request roadside mechanics on demand. Built with Expo, React Native, and TypeScript.

## Features
- Map with current user location and nearby mechanics
- Request service with UPI payment deep link
- Mechanic profile management (local storage, MVP)
- Firebase backend (Firestore, Cloud Functions)

## Setup Instructions

### 1. Install Expo CLI
```
npm install -g expo-cli
```

### 2. Add Google Maps API Keys
- Open `app.json` and replace:
  - `YOUR_IOS_GOOGLE_MAPS_API_KEY` (under `ios.config.googleMapsApiKey`)
  - `YOUR_ANDROID_GOOGLE_MAPS_API_KEY` (under `android.config.googleMaps.apiKey`)
- Get API keys from [Google Cloud Console](https://console.cloud.google.com/)

### 3. Add Firebase Config
- Open `src/firebase/config.ts` and replace all `YOUR_FIREBASE_*` placeholders with your Firebase project values.
- Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)

### 4. Deploy Cloud Functions
- Go to the `functions` directory:
```
cd functions
npm install
firebase deploy --only functions
```
- Make sure you have the [Firebase CLI](https://firebase.google.com/docs/cli) installed and initialized.

### 5. Run the App
```
npx expo start
```
- Scan the QR code with Expo Go or run on an emulator.

## Folder Structure
```
autoaid/
  src/
    screens/
    services/
    firebase/
    types/
  assets/
  functions/
```

## Notes
- UPI VPA and payment details are placeholders for testing. Replace with real values for production.
- AsyncStorage is used for MVP; switch to Firebase for production data.
- Cloud Function assigns nearest verified mechanic to new jobs.
