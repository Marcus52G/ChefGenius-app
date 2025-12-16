# Edit & Delete Recipe Feature

## Overview
Users can now edit and delete their own recipes with full Firestore integration. Only recipe owners can see and use Edit/Delete buttons.

## Files Created

### EditRecipeScreen.js
New screen for editing existing recipes with:
- Pre-filled form fields from the recipe being edited
- Image picker to change the recipe image
- Image upload to Firebase Storage for new images
- Firestore document update with `updateDoc`
- Server timestamp tracking (`updatedAt`)
- Loading state during save
- Cancel button to discard changes
- Error handling with alerts

**Key Features:**
- All 6 recipe fields editable: title, ingredients, instructions, prepTime, difficulty, calories
- Image upload optional (can update other fields without changing image)
- Detects if image URI is local (newly selected) vs remote URL (existing)
- Updates both Firestore and local RecipeContext
- Loading indicator during save operation

## Files Modified

### RecipeContext.js
Added two new functions to the recipe context:

```javascript
// Update recipe in local state
const updateRecipe = (recipeId, updatedData) => {
  setRecipes((prev) =>
    prev.map((recipe) =>
      recipe.id === recipeId ? { ...recipe, ...updatedData } : recipe
    )
  );
};

// Delete recipe from local state
const deleteRecipe = (recipeId) => {
  setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));
};
```

These are now exported in the context provider value.

### DetailsScreen.js
Enhanced with Edit and Delete functionality:

**Imports Added:**
- `useContext` from React
- `AuthContext` and `RecipeContext` contexts
- `deleteDoc` from Firestore
- `Alert` from react-native

**New State:**
- `deleting`: Tracks deletion operation status

**New Logic:**
- `isOwner`: Checks if current user owns the recipe
  - Compares `currentUser.uid` with `recipe.userId`
  - Fallback to email comparison
- `handleDelete()`: Shows confirmation alert before deletion
- `performDelete()`: Executes the deletion
  - Deletes from Firestore if recipe has Firestore ID
  - Updates local context
  - Shows success/error alerts
  - Navigates back to previous screen

**UI Changes:**
- Added `actionButtonsContainer` with Edit and Delete buttons
- Buttons only visible if user is recipe owner (`isOwner`)
- Edit button navigates to EditRecipeScreen with recipe data
- Delete button shows loading spinner during deletion
- Both buttons disabled during deletion to prevent double-clicks

### AppNavigator.js
Added navigation route for EditRecipeScreen:

```javascript
<Stack.Screen
  name="Edit"
  component={EditRecipeScreen}
  options={{ title: "Edit Recipe" }}
/>
```

## User Flows

### Edit Recipe
1. User views recipe details
2. If they own the recipe, Edit button appears
3. Click Edit → Navigate to EditRecipeScreen
4. Update any fields and optionally change image
5. Click "Save Changes" → Uploads image if new, updates Firestore, updates context
6. Returns to Details screen with updated data

### Delete Recipe
1. User views recipe details
2. If they own the recipe, Delete button appears
3. Click Delete → Confirmation alert
4. Confirm deletion → Deletes from Firestore and context
5. Returns to previous screen with success message

## Ownership Logic

A user owns a recipe if:
- `recipe.userId === currentUser.uid` (Primary method)
- OR `recipe.userEmail === currentUser.email` (Fallback)

This ensures recipes created with proper userId field are correctly identified as owned.

## Firestore Updates

When editing, the following fields are updated in Firestore:
- `title`
- `image` (if changed)
- `prepTime`
- `difficulty`
- `calories`
- `ingredients`
- `instructions`
- `updatedAt` (server timestamp)

The following fields are NOT updated:
- `userId`, `userName`, `userEmail` (creator info stays same)
- `createdAt` (original creation time preserved)

## Local vs Firestore Recipes

**Firestore Recipes:**
- Have numeric or alphanumeric IDs from Firestore
- Owner info included (userId, userName, userEmail)
- Can be edited/deleted by owner
- Persist across app restarts

**Local/Context Recipes:**
- Have local IDs (e.g., "1", "2", or "local_xxx")
- No owner information
- Can be edited/deleted by any user (for demo purposes)
- Lost on app restart unless synced

## Security Considerations

### Frontend Authorization
Current implementation checks ownership in UI, but relies on:
1. `isOwner` boolean in UI layer
2. Firestore Security Rules (server-side)

**Firestore Rules Should Include:**
```
match /recipes/{recipeId} {
  allow write: if request.auth.uid == resource.data.userId;
  allow delete: if request.auth.uid == resource.data.userId;
}
```

### Recommendations
- [ ] Implement Firestore Security Rules for server-side authorization
- [ ] Add user ID verification on backend before allowing updates
- [ ] Consider soft deletes (archived flag) for data recovery
- [ ] Add audit logging for recipe modifications

## Testing Checklist
- [ ] Edit own recipe with text changes
- [ ] Edit own recipe with new image upload
- [ ] Edit own recipe without changing image
- [ ] See Edit/Delete buttons only on own recipes
- [ ] Delete recipe with confirmation
- [ ] Cancel deletion from confirmation alert
- [ ] Verify Firestore document updated after edit
- [ ] Verify recipe removed from context after delete
- [ ] Navigate back after successful edit/delete
- [ ] Error messages display for failed operations
- [ ] Loading indicators show during operations

## Dependencies
- Firebase Firestore: `doc`, `updateDoc`, `deleteDoc`
- Firebase Storage: `uploadImageToStorage` (for image changes)
- React Navigation: Stack navigation with route params
- React Native: ActivityIndicator, Alert

## Future Enhancements
- Restore deleted recipes from trash (soft delete)
- Recipe edit history/versioning
- Batch edit multiple recipes
- Edit recipe from HomeScreen long-press menu
- Undo/Redo functionality
- Image deletion from Storage when replaced
