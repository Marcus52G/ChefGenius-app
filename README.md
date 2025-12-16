# Recipe App - Complete Setup Guide

## 📱 Project Overview

A React Native recipe app with Firebase backend that allows users to:
- Create accounts and authenticate
- Browse and search recipes
- Add new recipes
- Leave comments on recipes
- Mark favorite recipes
- View recipe details

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Node.js v14+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Firebase account (free): https://firebase.google.com

### Step 1: Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
npm install
```

### Step 2: Setup Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create new project (name: "Recipe App" or similar)
3. Enable Email/Password authentication
4. Create Firestore Database (production mode)
5. Go to Project Settings → Service Accounts
6. Generate private key (JSON file)
7. **Save as `backend/firebase-key.json`**

### Step 3: Configure Backend

Edit `backend/.env`:
```env
FIREBASE_DATABASE_URL=https://YOUR_PROJECT_ID.firebaseio.com
PORT=5000
```

### Step 4: Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```
You should see: `Server running on port 5000`

**Terminal 2 - Frontend:**
```bash
npm start
# or
expo start
```

Select Android/iOS/Web to run

---

## 📂 Project Structure

```
recipe-app/
├── backend/                          # Node.js/Express server
│   ├── routes/
│   │   ├── auth.js                  # Authentication endpoints
│   │   ├── recipes.js               # Recipe CRUD operations
│   │   └── comments.js              # Comment management
│   ├── middleware/
│   │   └── auth.js                  # Firebase token verification
│   ├── server.js                    # Express app setup
│   ├── firebase-key.json            # Firebase credentials (create this)
│   ├── .env                         # Environment variables
│   └── package.json
│
├── screens/                          # React Native screens
│   ├── WelcomeScreen.js
│   ├── SignInScreen.js              # Login (uses backend)
│   ├── SignUpScreen.js              # Registration (uses backend)
│   ├── HomeScreen.js
│   ├── DetailsScreen.js             # Recipe details + comments
│   ├── AddRecipeScreen.js
│   ├── FavouriteScreen.js
│   └── ProfileScreen.js
│
├── api/
│   └── client.js                    # API client for backend
│
├── context/
│   └── RecipeContext.js
│
├── navigation/
│   └── Appnavigator.js              # Navigation setup
│
├── assets/
│   └── images/                      # Local recipe images
│
├── FIREBASE_SETUP.md                # Detailed Firebase guide
├── QUICK_START.md                   # Quick reference
├── package.json
└── App.js
```

---

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/profile` - Get user profile (requires token)

### Recipes
- `GET /api/recipes` - Get all recipes
- `GET /api/recipes/:id` - Get single recipe
- `POST /api/recipes` - Create recipe (requires auth)
- `PUT /api/recipes/:id` - Update recipe (requires auth)
- `DELETE /api/recipes/:id` - Delete recipe (requires auth)

### Comments
- `GET /api/comments/recipe/:recipeId` - Get recipe comments
- `POST /api/comments` - Add comment (requires auth)
- `DELETE /api/comments/:id` - Delete comment (requires auth)

---

## 🔐 Frontend API Configuration

Edit `api/client.js` for different environments:

**Android Emulator (default):**
```javascript
const API_BASE_URL = 'http://10.0.2.2:5000/api';
```

**Physical Device/iOS:**
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
// Find IP: ipconfig (Windows) or ifconfig (Mac/Linux)
```

---

## ✅ Features Implemented

- ✅ User Authentication (Signup/Signin)
- ✅ Firebase Authentication & Firestore
- ✅ Recipe CRUD Operations
- ✅ Comment System
- ✅ Bottom Tab Navigation
- ✅ Recipe Details Screen
- ✅ Add Recipe Functionality
- ✅ Local Image Assets
- ✅ Responsive UI Design
- ✅ Protected API Routes

---

## 🧪 Testing the App

### Test Sign Up
1. Open app on Android/iOS
2. Tap "Create account"
3. Enter: Name, Email, Password
4. Submit → Should navigate to Home

### Test Add Recipe
1. On Home screen, tap "+" button
2. Fill recipe details
3. Submit → Recipe appears in list

### Test Comments
1. Tap any recipe card
2. Scroll to comments section
3. Write comment and submit
4. Comment appears immediately

### Check Firebase
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Open your project
3. Check Firestore Database:
   - `users` collection - stored user profiles
   - `recipes` collection - created recipes
   - `comments` collection - recipe comments

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot connect to server" | Ensure backend runs on port 5000, check firewall |
| "Firebase not initialized" | Check `firebase-key.json` exists in `backend/` folder |
| "Authentication error" | Verify email/password in Firebase Console |
| "Network error on device" | Use machine IP instead of `10.0.2.2` in `api/client.js` |
| "Comments not loading" | Check recipe ID is passed correctly to API |
| "CORS error" | Backend has CORS enabled; check server logs for details |

---

## 📦 Dependencies

**Backend:**
- express - Web framework
- firebase-admin - Firebase SDK
- cors - Cross-origin requests
- dotenv - Environment variables

**Frontend:**
- react-native - Mobile framework
- @react-navigation - Navigation
- @react-native-async-storage - Local storage
- expo - Development platform

---

## 🔒 Security Notes

**Never commit to GitHub:**
- `backend/firebase-key.json`
- `backend/.env`

**Already in .gitignore:**
```
node_modules/
firebase-key.json
.env
```

---

## 📚 Documentation Files

- `FIREBASE_SETUP.md` - Detailed Firebase configuration
- `QUICK_START.md` - Quick reference guide
- `BACKEND_SETUP.md` - Backend-specific setup

---

## 🎯 Next Steps

1. ✅ Install dependencies
2. ✅ Create Firebase project
3. ✅ Download firebase-key.json
4. ✅ Configure .env
5. ✅ Start backend: `npm start` (in backend/)
6. ✅ Start frontend: `expo start`
7. ✅ Test signup/login
8. ✅ Test recipe creation
9. ✅ Test comments

---

## 💡 Tips

- Use [Postman](https://www.postman.com/) to test backend API
- Check server logs for debugging: `npm start` output
- Use Firefox DevTools to inspect network requests
- Keep Firebase Console open while testing
- Test on both Android emulator and physical device

---

## 🚀 Deployment

When ready for production:

1. Deploy backend to:
   - [Heroku](https://www.heroku.com/) (free tier available)
   - [Firebase Functions](https://firebase.google.com/docs/functions)
   - [AWS Lambda](https://aws.amazon.com/lambda/)

2. Deploy frontend:
   - [Expo Go](https://expo.dev/go) (easiest)
   - Google Play Store / Apple App Store

3. Update API URL in `api/client.js`

---

**Happy cooking! 🍳**

For issues or questions, check the individual setup guide files or Firebase documentation.
