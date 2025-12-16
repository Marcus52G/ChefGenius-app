# 🚀 Installation & Setup Guide

## System Requirements

- **Node.js** v14+ ([Download](https://nodejs.org/))
- **npm** v6+ (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Expo CLI**: `npm install -g expo-cli`
- **Firebase Account** (free): https://firebase.google.com

---

## ⚡ 5-Step Quick Setup

### Step 1: Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

### Step 2: Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click **"Create project"**
3. Name it "Recipe App" (or your choice)
4. Click **"Create project"** and wait

### Step 3: Enable Firebase Services

**Authentication:**
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Click **Save**

**Firestore Database:**
1. → **Firestore Database** → **Create database**
2. Select **Production mode**
3. Choose your region (closest to you)
4. Click **Enable**

### Step 4: Get Service Account Key

1. Click ⚙️ icon (top right) → **Project Settings**
2. Click **Service Accounts** tab
3. Click **Generate new private key**
4. Save the JSON file
5. **Rename it to `firebase-key.json`**
6. **Move it to `backend/` folder**

```
recipe-app/backend/firebase-key.json  ← File should be here
```

### Step 5: Configure & Start

**Update `backend/.env`:**
```env
FIREBASE_DATABASE_URL=https://YOUR-PROJECT-ID.firebaseio.com
PORT=5000
```

Find `YOUR-PROJECT-ID` in Firebase Console URL or Project Settings.

**Start Backend (Terminal 1):**
```bash
cd backend
npm start
```

**Start Frontend (Terminal 2):**
```bash
npm start
```

Press `a` for Android, `i` for iOS, or `w` for web.

---

## ✅ Verify Installation

### Check Backend
```bash
curl http://localhost:5000/health
```
Should return: `{"status":"Server running","firebase":"connected"}`

### Check Frontend
- App opens in emulator/device
- See **Welcome** screen with three buttons
- No red error screens

### Test Sign Up
1. Tap **"Create account"**
2. Enter: Name, Email, Password
3. Tap **"Create account"**
4. Should navigate to **Home** screen

### Verify Firestore
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. → **Firestore Database**
3. You should see `users` collection with your new user

---

## 📱 Running on Different Platforms

### Android Emulator (Default)
```bash
npm start
# Press 'a'
```

### iOS Simulator (macOS only)
```bash
npm start
# Press 'i'
```

### Physical Device
1. Install **Expo Go** app from Play Store/App Store
2. In terminal: `npm start`
3. Scan QR code with device camera
4. Opens in Expo Go

**For physical device API calls:**
Edit `api/client.js` line 3:
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
```

Get IP:
- **Windows**: PowerShell → `ipconfig` → Look for IPv4 Address
- **Mac/Linux**: Terminal → `ifconfig` → Look for inet

---

## 🗂️ Project Structure

```
recipe-app/
├── backend/                    # Node.js backend
│   ├── routes/
│   │   ├── auth.js            # User authentication
│   │   ├── recipes.js         # Recipe CRUD
│   │   └── comments.js        # Comment management
│   ├── middleware/
│   │   └── auth.js            # Firebase token verification
│   ├── server.js              # Express server
│   ├── firebase-key.json      # Firebase credentials (CREATE THIS!)
│   ├── .env                   # Environment variables
│   ├── package.json
│   └── node_modules/
│
├── screens/                    # React Native screens
│   ├── WelcomeScreen.js
│   ├── SignInScreen.js        # Login (uses backend)
│   ├── SignUpScreen.js        # Registration (uses backend)
│   ├── HomeScreen.js          # Recipe list
│   ├── DetailsScreen.js       # Recipe + comments
│   ├── AddRecipeScreen.js     # Create recipe
│   ├── FavouriteScreen.js
│   └── ProfileScreen.js
│
├── api/
│   └── client.js              # API client library
│
├── context/
│   └── RecipeContext.js
│
├── navigation/
│   └── Appnavigator.js
│
├── assets/
│   └── images/                # Recipe images
│
├── App.js                     # App entry point
├── package.json
├── README.md
├── FIREBASE_SETUP.md
└── QUICK_START.md
```

---

## 🐛 Common Issues & Fixes

### Issue: "Firebase not initialized"
**Cause:** Missing `firebase-key.json`
**Fix:** 
1. Download service account key from Firebase
2. Save as `backend/firebase-key.json`
3. Restart backend: `npm start`

### Issue: "Cannot connect to server"
**Cause:** Backend not running or wrong port
**Fix:**
1. Check backend terminal shows `Server running on port 5000`
2. Check firewall allows port 5000
3. Run: `curl http://localhost:5000/health`

### Issue: "Network error" on phone
**Cause:** Using `10.0.2.2` on physical device
**Fix:** Update `api/client.js`:
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
```

### Issue: "Module not found: api/client"
**Cause:** Missing import statement
**Fix:** Check SignInScreen.js/SignUpScreen.js have:
```javascript
import api from '../api/client';
```

### Issue: "Firestore permission error"
**Cause:** Firebase security rules too strict
**Fix:** Go to Firestore → Rules → Set to:
```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🔄 Clean Installation (if needed)

```bash
# Remove node_modules
rm -rf node_modules backend/node_modules

# Remove dependencies lock file
rm package-lock.json

# Reinstall everything
npm install
cd backend && npm install && cd ..

# Start fresh
npm start
```

---

## 📚 Useful Commands

```bash
# Start frontend
npm start

# Start backend
cd backend && npm start

# Check backend health
curl http://localhost:5000/health

# Run on specific platform
npm start -- --android
npm start -- --ios
npm start -- --web

# Clear cache
expo start -c

# View logs
npm start -- --verbose
```

---

## ✨ What Works After Setup

✅ Sign up with email/password
✅ Sign in to existing account
✅ View recipe list on home screen
✅ Tap recipe to see details
✅ Add comments to recipes
✅ Create new recipes
✅ Mark favorites
✅ Tab navigation at bottom
✅ Back button on details screen

---

## 🎯 Next Steps

1. ✅ Complete setup above
2. ✅ Test sign up/login
3. ✅ Create a recipe
4. ✅ Add a comment
5. ✅ Explore all features
6. ✅ Read individual setup guides for advanced configuration

---

## 📞 Need Help?

Check these files for detailed guides:
- `README.md` - Project overview
- `FIREBASE_SETUP.md` - Firebase configuration
- `QUICK_START.md` - Quick reference

Or check the server logs for error messages:
```bash
cd backend
npm start
# Watch for error messages
```

---

**You're ready to build! 🎉**

Start with: `npm start` in terminal, then `cd backend && npm start` in another terminal.
