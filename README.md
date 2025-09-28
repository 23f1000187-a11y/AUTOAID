# AutoAid - Roadside Mechanic On-Demand App

A cross-platform mobile app built with React Native, Expo, and TypeScript that connects users with nearby roadside mechanics for on-demand automotive services.

## Features

- **Real-time Location**: Find and display nearby verified mechanics on an interactive map
- **Service Request**: One-tap service requests with integrated UPI payment
- **Mechanic Profiles**: Comprehensive mechanic profiles with skills and ratings
- **Firebase Integration**: Real-time database with automatic mechanic assignment
- **UPI Payments**: Seamless integration with PhonePe, Paytm, and Google Pay

## Project Structure

```
AutoAid/
├── App.tsx                          # Main app entry point with navigation
├── app.json                         # Expo configuration
├── package.json                     # Dependencies and scripts
├── assets/
│   └── mechanics.json              # Mock mechanic data for testing
├── src/
│   ├── screens/
│   │   ├── MapScreen.tsx           # Main map view with mechanic markers
│   │   └── MechanicProfileScreen.tsx # Mechanic profile form
│   ├── services/
│   │   ├── location.ts             # Location permissions and GPS
│   │   ├── firestore.ts            # Firebase database helpers
│   │   └── payments/
│   │       └── upi.ts              # UPI payment integration
│   ├── firebase/
│   │   └── config.ts               # Firebase initialization
│   └── types/
│       └── index.ts                # TypeScript type definitions
└── functions/
    └── index.ts                    # Firebase Cloud Functions
```

## Setup Instructions

### 1. Install Expo CLI

```bash
npm install -g @expo/cli
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Google Maps API Keys

1. Get API keys from [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Maps SDK for Android and iOS
3. Update `app.json`:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ANDROID_GOOGLE_MAPS_API_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_IOS_GOOGLE_MAPS_API_KEY"
      }
    }
  }
}
```

### 4. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database and Authentication
3. Update `src/firebase/config.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### 5. Deploy Firebase Cloud Functions

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init functions

# Deploy functions
cd functions
npm install
firebase deploy --only functions
```

### 6. Run the App

```bash
npx expo start
```

Choose your platform:
- Press `a` for Android
- Press `i` for iOS
- Press `w` for web

## Configuration Notes

### UPI Payment Setup

Update the UPI VPA in `src/services/payments/upi.ts`:
```typescript
const paymentDetails = {
  pa: 'your-merchant@upi', // Replace with your UPI ID
  pn: 'AutoAid Services',
  // ...
};
```

### Location Permissions

The app requests foreground location permissions. For production:
1. Add location usage description in `app.json`
2. Test on physical devices for accurate GPS data

### Mock Data

The app uses mock mechanic data from `assets/mechanics.json` for development. In production, this data comes from Firestore.

## Development

### Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Start on Android
- `npm run ios` - Start on iOS
- `npm run web` - Start web version

### Firebase Rules

Set up Firestore security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /mechanics/{mechanicId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /jobs/{jobId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Production Deployment

1. Build the app: `expo build:android` / `expo build:ios`
2. Deploy Cloud Functions: `firebase deploy --only functions`
3. Configure environment-specific Firebase configs
4. Set up proper authentication and security rules
5. Add push notifications for job updates
6. Implement proper error handling and analytics

## Features Roadmap

- [ ] User authentication (phone/email)
- [ ] Real-time job tracking
- [ ] Rating and review system
- [ ] Push notifications
- [ ] Advanced search filters
- [ ] Mechanic verification workflow
- [ ] Payment history and receipts
- [ ] Multi-language support

## License

MIT License - see LICENSE file for details
