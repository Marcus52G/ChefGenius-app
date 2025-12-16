# Firebase Setup Guide for Recipe App

## 🔥 Firebase Configuration

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name (e.g., "Recipe App")
4. Disable Google Analytics (optional)
5. Click **"Create project"** and wait for completion

### Step 2: Set Up Firebase Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. Click **Save**

### Step 3: Create Firestore Database

1. Go to **Firestore Database** → **Create database**
2. Select **Start in production mode**
3. Choose your region (closest to your users)
4. Click **Enable**

### Step 4: Get Service Account Key

1. Go to **Project Settings** (⚙️ icon, top right)
2. Click **Service Accounts** tab
3. Click **Generate new private key**
4. A JSON file downloads automatically
5. **IMPORTANT:** Rename it to `firebase-key.json` and place in `backend/` folder

```
recipe-app/
├── backend/
│   ├── firebase-key.json  ← PUT YOUR KEY HERE
│   ├── server.js
│   └── ...
```

### Step 5: Get Firebase Web Config

1. Go to **Project Settings** (⚙️ icon)
2. Click **General** tab
3. Under **Your apps**, click the Web app icon (`</>``)
4. Copy the config object
5. Update `App.js` in your React Native project:

```javascript
// In App.js, add your Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 6: Update Backend .env

Edit `backend/.env`:

```env
FIREBASE_DATABASE_URL=https://YOUR_PROJECT_ID.firebaseio.com
PORT=5000
```

---

## 🚀 Start the Backend

```bash
cd backend
npm install
npm start
```

Server will run on `http://localhost:5000`

---

## 📱 Update Frontend

The `api/client.js` is already configured to work with the Firebase backend.

For physical devices, update API URL:
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
```

---

## ✅ Firebase Collections

Your Firestore will automatically create these collections:

- **users** - User profiles
- **recipes** - All recipes
- **comments** - Recipe comments

---

## 🔐 Firestore Security Rules (Optional)

For production, add these rules to secure your data:

Go to **Firestore Database** → **Rules** and paste:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    // Recipes collection
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }

    // Comments collection
    match /comments/{commentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow delete: if request.auth.uid == resource.data.userId;
    }
  }
}
```

Click **Publish** after adding rules.

---

## 🧪 Test Firebase Backend

### Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Sign In
```bash
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

## ⚠️ Important Security Notes

**NEVER commit these files to GitHub:**
- `backend/firebase-key.json` - Private service key
- `backend/.env` - Contains sensitive data

Add to `.gitignore`:
```
firebase-key.json
.env
node_modules/
```

---

## 🔗 Useful Firebase Links

- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Queries](https://firebase.google.com/docs/firestore/query-data/queries)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

---

## ✨ Features Implemented

✅ Firebase Authentication (Email/Password)
✅ Firestore Database
✅ User Credentials Storage
✅ Recipe Management
✅ Comments System
✅ Protected API Routes

**Your Recipe App is now using Firebase! 🎉**
