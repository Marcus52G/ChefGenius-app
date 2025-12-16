# Recipe App - Backend Integration Setup

## Backend Setup Instructions

### Prerequisites
- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- npm

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Edit `backend/.env` with your MongoDB connection:

```env
MONGODB_URI=mongodb://localhost:27017/recipe-app
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/recipe-app

JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**OR use MongoDB Atlas** (cloud):
- Create account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get connection string
- Update MONGODB_URI in .env

### 4. Start the Backend Server

```bash
npm start
# OR for development with auto-reload:
npm run dev
```

Server will run on `http://localhost:5000`

---

## Frontend Integration

### 1. Update API Base URL (if needed)

In `api/client.js`, update the API_BASE_URL based on your setup:

**Android Emulator:**
```javascript
const API_BASE_URL = 'http://10.0.2.2:5000/api';
```

**Physical Device/iOS:**
```javascript
const API_BASE_URL = 'http://YOUR_MACHINE_IP:5000/api';
// Example: http://192.168.1.100:5000/api
```

To find your machine IP:
- **Windows:** Open cmd and run `ipconfig` (look for IPv4 Address)
- **Mac/Linux:** Run `ifconfig` or `hostname -I`

### 2. Install Frontend Dependencies (if not already done)

```bash
npm install @react-native-async-storage/async-storage
```

---

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Login
- `GET /api/auth/profile` - Get user profile (requires token)

### Recipes
- `GET /api/recipes` - Get all recipes
- `GET /api/recipes/:id` - Get single recipe
- `POST /api/recipes` - Create recipe (requires token)
- `PUT /api/recipes/:id` - Update recipe (requires token)
- `DELETE /api/recipes/:id` - Delete recipe (requires token)

### Comments
- `GET /api/comments/recipe/:recipeId` - Get recipe comments
- `POST /api/comments` - Add comment (requires token)
- `DELETE /api/comments/:id` - Delete comment (requires token)

---

## Testing the Backend

Use **Postman** or **Thunder Client** to test endpoints:

### Sign Up Example
```
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Sign In Example
```
POST http://localhost:5000/api/auth/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Recipe (requires token from signup/signin response)
```
POST http://localhost:5000/api/recipes
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN_HERE

{
  "name": "My Recipe",
  "description": "A delicious recipe",
  "ingredients": ["ingredient1", "ingredient2"],
  "instructions": "Step by step...",
  "image": "image_url_or_path"
}
```

---

## Troubleshooting

### Connection Issues
- Make sure MongoDB is running
- Check MONGODB_URI in .env
- Verify backend server started: `http://localhost:5000`

### CORS Errors
- Backend already has CORS enabled for all origins
- If issues persist, update server.js CORS settings

### Token Errors
- Ensure you're including the Bearer token from signup/signin
- Format: `Authorization: Bearer YOUR_TOKEN`

### Android Emulator Connection
- Use `10.0.2.2` instead of `localhost`
- Ensure firewall allows port 5000
- Check with: `adb shell ping 10.0.2.2`

---

## Features Implemented

✅ User Authentication (Signup/Signin)
✅ Password Hashing (bcryptjs)
✅ JWT Token Authentication
✅ User Recipe Storage
✅ Comment System with User Association
✅ Protected Routes (requires authentication)
✅ CORS Enabled
✅ MongoDB Integration

---

## Database Schema

### User
- name (String)
- email (String, unique)
- password (String, hashed)
- createdAt (Date)

### Recipe
- title (String)
- description (String)
- ingredients (Array)
- instructions (String)
- image (String)
- userId (Reference to User)
- createdAt (Date)

### Comment
- text (String)
- author (String)
- userId (Reference to User)
- recipeId (Reference to Recipe)
- createdAt (Date)

---

## Next Steps

1. ✅ Start backend server
2. ✅ Test auth endpoints with Postman
3. ✅ Run React Native app
4. ✅ Sign up/in to create account
5. ✅ Add recipes through app
6. ✅ Comment on recipes

Enjoy your recipe app! 🍳
