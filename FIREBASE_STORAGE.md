# Firebase Storage Integration - Image Upload

## Overview
Firebase Storage has been integrated into the recipe app to handle image uploads for recipes. Users can now upload recipe images directly from their device to cloud storage.

## Files Modified/Created

### 1. **firebase.js** (Modified)
- Added Firebase Storage import: `getStorage`
- Initialized Firebase Storage: `export const storage = getStorage(app)`
- Storage bucket: `chefgenius-5604c.firebasestorage.app`

### 2. **utils/imageUpload.js** (New)
Created utility functions for image handling:

#### `uploadImageToStorage(imageUri, userId)`
- Uploads a single image to Firebase Storage
- Parameters:
  - `imageUri`: Local file URI from ImagePicker (required)
  - `userId`: Current user's UID for organizing storage (required)
- Returns: Download URL of the uploaded image
- File structure: `recipes/{userId}/{timestamp}-{randomId}.jpg`

#### `uploadImageWithProgress(imageUri, userId, onProgress)`
- Uploads image with progress callback support
- Parameters:
  - `imageUri`: Local file URI
  - `userId`: Current user's UID
  - `onProgress`: Callback function (0-100)
- Useful for showing upload progress to users

### 3. **screens/AddRecipeScreen.js** (Modified)
Updated to use Firebase Storage:

**New Imports:**
- `ActivityIndicator, Alert` from react-native
- `AuthContext` for accessing current user
- `addDoc, collection, serverTimestamp` from Firestore
- `uploadImageToStorage` from utils
- `db` from firebase config

**New Features:**
- `uploading` state to track upload progress
- `handleSave` now async with Firebase Storage integration
- Image upload to Storage before Firestore save
- Recipe saved to Firestore with metadata:
  - `userId`: Creator's UID
  - `userName`: Creator's display name
  - `userEmail`: Creator's email
  - `createdAt`: Server timestamp
  - `updatedAt`: Server timestamp
- Loading indicator while uploading
- Disabled button state during upload
- Better error handling with Alert dialogs

## Usage

### Basic Image Upload
```javascript
import { uploadImageToStorage } from "../utils/imageUpload";

// In component
const imageUrl = await uploadImageToStorage(imageUri, currentUser.uid);
```

### With Progress Tracking
```javascript
const imageUrl = await uploadImageWithProgress(
  imageUri,
  currentUser.uid,
  (progress) => console.log(`Upload: ${progress}%`)
);
```

## Storage Structure
```
recipes/
  ├── {userId1}/
  │   ├── 1704832741023-abc123def.jpg
  │   ├── 1704832985456-xyz789uvw.jpg
  │   └── ...
  ├── {userId2}/
  │   ├── 1704833102789-lmn456opq.jpg
  │   └── ...
  └── ...
```

## Security Rules (Firebase Console)
The following security rules should be set in Firebase Console:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /recipes/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

## Error Handling
- Image URI validation
- User authentication check
- File reading errors
- Upload failures with descriptive messages
- Network error handling

## Dependencies
- `firebase/storage`: v12.6.0+
- `expo-file-system`: Already installed (Expo dependency)
- `expo-image-picker`: Already installed

## Future Enhancements
- Image compression before upload
- Progress bar UI component
- Multiple image uploads
- Image cropping/editing
- Image deletion from Storage
- Thumbnail generation
- Image caching

## Testing Checklist
- [ ] User can select image from device
- [ ] Image uploads successfully to Storage
- [ ] Download URL is generated correctly
- [ ] Recipe is saved to Firestore with image URL
- [ ] Loading indicator shows during upload
- [ ] Button is disabled during upload
- [ ] Error messages display for failed uploads
- [ ] Uploaded images are accessible
