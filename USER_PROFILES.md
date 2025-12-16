# User Profiles Feature Documentation

## Overview
Complete user profile system with photo uploads, bio, statistics tracking, and profile management.

## Files Created

### EditProfileScreen.js
Screen for users to edit their profile information:
- Load existing profile data from Firestore
- Edit name and bio
- Upload or change profile photo
- Display profile statistics (recipes, followers, following)
- Save changes to both Firebase Auth and Firestore
- Read-only email display
- Loading states during data operations

**Features:**
- Pre-fills form with current user data
- Circular profile photo with 120x120px display
- Image picker for new photo upload
- Upload to Firebase Storage in `profiles/{userId}` folder
- Updates both Auth profile and Firestore document
- Read-only email field (shows but cannot edit)
- Profile stats display (read-only during edit)
- Save and Cancel buttons with proper states

## Files Modified

### SignUpScreen.js
Enhanced registration with profile creation:

**Additions:**
- Profile photo picker with ImagePicker
- Bio input field (optional)
- Profile photo upload during signup
- Uses `uploadImageToStorage` for cloud storage
- Firestore user document includes:
  - `photoURL`: Profile photo URL from Storage
  - `bio`: User biography
  - `recipeCount`: Starts at 0
  - `followerCount`: Starts at 0 (future feature)
  - `followingCount`: Starts at 0 (future feature)
  - `createdAt` & `updatedAt`: Server timestamps

**Profile Photo:**
- 100x100px circular preview during signup
- Optional (can skip if no photo selected)
- Uploaded to Firebase Storage on account creation
- Placeholder text if not selected

### ProfileScreen.js
Complete profile display and management:

**Displays:**
- Large profile photo (120x120px circular)
- User name from Firestore
- Email address
- Bio text
- Profile statistics:
  - Recipe count (from Firestore + live query count)
  - Follower count
  - Following count

**Functionality:**
- Edit Profile button → Navigate to EditProfileScreen
- Sign Out button with confirmation dialog
- List user's recipes in scrollable section
- Delete individual recipes from profile
- Quick action to create first recipe if empty
- Loads profile data on screen focus using `useFocusEffect`
- Shows loading indicator while fetching data

**Recipe Cards:**
- Thumbnail image
- Recipe title and details (prepTime, difficulty)
- Delete button for each recipe
- Empty state with "Create your first recipe" button

### AddRecipeScreen.js
Updated to track recipe creation:

**Changes:**
- Import `doc`, `updateDoc`, `increment` from Firestore
- After recipe is saved to Firestore:
  - Increment `recipeCount` in user's profile document
  - Uses Firestore `increment()` for atomic operations

```javascript
const userRef = doc(db, 'users', currentUser.uid);
await updateDoc(userRef, {
  recipeCount: increment(1)
});
```

### Navigation (Appnavigator.js)
Added EditProfileScreen route:
```javascript
<Stack.Screen
  name="EditProfile"
  component={EditProfileScreen}
  options={{ title: "Edit Profile" }}
/>
```

## Firestore Structure

### Users Collection
```
users/{userId}
├── uid: string (user ID)
├── name: string (display name)
├── email: string (email address)
├── bio: string (user biography)
├── photoURL: string or null (profile photo URL)
├── recipeCount: number (total recipes created)
├── followerCount: number (followers count)
├── followingCount: number (following count)
├── createdAt: timestamp (account creation)
└── updatedAt: timestamp (last profile update)
```

### Storage Structure
```
profiles/
├── {userId1}/
│   └── {timestamp}-{randomId}.jpg
├── {userId2}/
│   └── {timestamp}-{randomId}.jpg
└── ...
```

## User Flows

### Creating Account with Profile
1. User fills SignUpScreen form:
   - Full Name (required)
   - Email (required)
   - Password (required, 6+ chars)
   - Bio (optional)
   - Profile Photo (optional - tap to select)
2. Tap "Create account"
3. System:
   - Creates Firebase Auth account
   - Uploads profile photo to Storage if provided
   - Updates Auth profile with name and photo URL
   - Creates Firestore user document with full profile
4. Navigate to MainTabs after success

### Viewing Profile
1. User navigates to Profile tab
2. System loads:
   - User profile from Firestore
   - User's recipes from Firestore (filtered by userId)
3. Displays:
   - Profile photo, name, email, bio
   - Stats (recipe count, followers, following)
   - List of user's recipes with thumbnails
4. User can:
   - Edit profile (tap "Edit Profile" button)
   - Sign out (tap "Sign Out" button)
   - Delete recipe (tap ✕ on recipe card)
   - Create recipe (tap card when empty)

### Editing Profile
1. From ProfileScreen, tap "Edit Profile"
2. Navigate to EditProfileScreen
3. Form pre-filled with current data
4. User can:
   - Change name
   - Change bio
   - Change profile photo (tap circular photo)
   - View stats (read-only)
5. Tap "Save Changes"
6. System:
   - Uploads new photo if selected (local file)
   - Updates Firebase Auth profile
   - Updates Firestore user document
7. Navigate back to ProfileScreen
8. Profile updated on screen refresh (useFocusEffect)

## Image Upload for Profiles

Profile photos use the same `uploadImageToStorage` utility as recipes:
- Organized in `profiles/{userId}/` folder
- Automatic cleanup handled by Storage rules
- Reused when editing (replaced with new photo)
- PhotoURL stored in both Auth and Firestore

## Statistics Tracking

### Recipe Count
- Incremented when user creates recipe (AddRecipeScreen)
- Uses Firestore `increment()` for atomic operations
- Displayed in ProfileScreen (live query vs stored count)
- Should match actual recipe count from collection query

### Followers/Following
- Currently showing 0 (placeholder for future implementation)
- Data structure ready for follow/unfollow feature
- Incremented/decremented when users follow/unfollow each other

## Security Considerations

### Firestore Security Rules
Recommended rules for user profiles:
```
match /users/{userId} {
  allow read: if request.auth != null;
  allow write: if request.auth.uid == userId;
  allow create: if request.auth.uid == userId;
}
```

### Storage Security Rules
Profile photos:
```
match /profiles/{userId}/{allPaths=**} {
  allow read: if request.auth != null;
  allow write: if request.auth.uid == userId;
}
```

## UI Components

### Profile Photo Display
- Circular 120x120px (ProfileScreen)
- Circular 100x100px (SignUpScreen)
- Circular 120x120px (EditProfileScreen)
- With border styling
- Fallback placeholder: "No Photo"

### Stats Display
- Three stat boxes (Recipes, Followers, Following)
- Number in blue (#2563EB)
- Label in gray (#6B7280)
- Bordered section with dividing lines

### Recipe Cards
- Horizontal layout with image thumbnail
- Title and details on right
- Delete icon (✕) on far right
- Tap to delete with confirmation

## Performance Considerations

### Profile Loading
- Uses `useFocusEffect` to reload on screen focus
- Parallel queries for user data and recipes
- Loading state shown while fetching
- Cache via React state between navigations

### Image Optimization
- 0.7 quality JPEG compression on selection
- Base64 conversion before upload
- Reused utility function for consistency
- Organized storage structure for easy cleanup

## Testing Checklist

Profile Creation:
- [ ] Sign up with profile photo
- [ ] Sign up without profile photo
- [ ] Photo uploads successfully
- [ ] Bio text saved
- [ ] User document created in Firestore
- [ ] Auth profile updated with name and photo

Profile View:
- [ ] Profile photo displays correctly
- [ ] Name and email show correctly
- [ ] Bio displays (or placeholder if empty)
- [ ] Stats show correctly
- [ ] User recipes list loads
- [ ] Empty state shows if no recipes

Profile Edit:
- [ ] Edit name
- [ ] Edit bio
- [ ] Change profile photo
- [ ] Save changes successfully
- [ ] Firestore document updates
- [ ] Auth profile updates
- [ ] Changes persist after navigation away

Profile Management:
- [ ] Delete individual recipe from profile
- [ ] Recipe count decrements
- [ ] Sign out with confirmation
- [ ] Can create recipe from profile

## Future Enhancements

1. **Follow System**
   - Follow/unfollow users
   - Update followerCount/followingCount
   - Follow button on other users' profiles

2. **Social Features**
   - User profiles viewable by others
   - Public recipe collections
   - Recipe ratings and reviews

3. **Profile Badges**
   - Top recipe creator badge
   - Verified user badge
   - Achievement badges

4. **Profile Customization**
   - Customize profile theme color
   - Banner image
   - Social media links

5. **Profile Analytics**
   - Recipe view count
   - Most popular recipe
   - User stats over time

6. **Backup/Export**
   - Download profile data
   - Export recipes as PDF
   - Bulk operations

## Dependencies

- Firebase Auth: `updateProfile`
- Firestore: `doc`, `getDoc`, `updateDoc`, `setDoc`, `increment`, `serverTimestamp`, `query`, `collection`, `where`, `getDocs`, `deleteDoc`
- Firebase Storage: `uploadImageToStorage` utility
- React Navigation: `useFocusEffect`, `useNavigation`
- Expo ImagePicker: `ImagePicker`
