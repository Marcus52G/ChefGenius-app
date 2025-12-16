# Quick Start Guide - Backend Integration

## 🚀 5-Minute Setup

### Step 1: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB from: https://www.mongodb.com/try/download/community
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas (Cloud) - RECOMMENDED**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Copy connection string
5. Update `backend/.env` with your connection string

### Step 2: Install & Start Backend

```bash
cd backend
npm install
npm start
```

You should see: `Server running on port 5000`

### Step 3: Update Frontend API URL

**For Android Emulator:**
No changes needed - already set to `http://10.0.2.2:5000/api`

**For Physical Device/iOS:**
Edit `api/client.js` line 3:
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
```

Find your IP:
- **Windows:** Open PowerShell → `ipconfig` → Look for IPv4 Address
- **Mac:** Terminal → `ifconfig` → Look for inet

### Step 4: Run Frontend

```bash
npm start
# or
expo start
```

---

## 🎯 Test the Integration

### Sign Up
1. Open app
2. Tap "Create account"
3. Fill in: Name, Email, Password
4. Submit
5. Should navigate to Home screen

### Check Backend
1. Open MongoDB Compass or Atlas
2. Go to `recipe-app` database
3. Check `users` collection - your user should be there!

### Add a Recipe
1. On Home screen, tap "+" button
2. Fill recipe details
3. Submit
4. Check MongoDB - recipe saved under `recipes` collection!

### Post a Comment
1. Tap on any recipe
2. Scroll to comments section
3. Write comment and submit
4. Check MongoDB - comment saved under `comments` collection!

---

## ✅ Verify Everything Works

```bash
# Terminal 1: Check backend is running
curl http://localhost:5000/api/recipes

# Should return: [] (empty array or list of recipes)
```

---

## 📱 Common Issues

| Issue | Solution |
|-------|----------|
| "Cannot connect to server" | Check backend is running on port 5000 |
| "MongoDB connection error" | Start MongoDB or check connection string in .env |
| "Network error on physical device" | Replace `10.0.2.2` with your machine IP in api/client.js |
| "CORS error" | Backend already has CORS enabled, check network logs |

---

## 🔧 Key Files

- `backend/server.js` - Main server
- `backend/models/` - Database schemas
- `backend/routes/` - API endpoints
- `api/client.js` - Frontend API client
- `screens/SignInScreen.js` - Login (uses backend)
- `screens/SignUpScreen.js` - Registration (uses backend)
- `screens/DetailsScreen.js` - Comments (uses backend)

---

## 📚 Full Documentation

See `BACKEND_SETUP.md` for detailed API documentation and advanced setup.

**You're all set! 🎉**
