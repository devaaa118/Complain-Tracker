# ComplainHub Setup Instructions

## 🔥 Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Create Firestore Database
5. Enable Storage (optional)

### 2. Get Firebase Config
1. Go to Project Settings > General
2. Add a web app
3. Copy the config object

### 3. Backend Setup
1. Go to Project Settings > Service Accounts
2. Generate new private key
3. Download the JSON file
4. Rename it to `firebase-service-account.json`
5. Place it in: `ComplainHubBackend/src/main/resources/`

### 4. Frontend Setup
1. Copy your Firebase config
2. Update `ComplainHubFr/src/firebaseConfig.ts`

## 🚀 Running the Application

### Backend:
```bash
cd ComplainHubBackend
mvn spring-boot:run
```

### Frontend:
```bash
cd ComplainHubFr
npm install
npm run dev
```

## 📝 Important Notes
- Never commit `firebase-service-account.json` to git
- Keep your Firebase config secure
- Use environment variables in production

## 🔐 Security
The `firebase-service-account.json` file contains sensitive credentials and is excluded from git via `.gitignore`