// screens/ProfileScreen.js
import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { resolveImage } from '../utils/imageResolver';
import { doc, getDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { currentUser, logout } = useContext(AuthContext);
  const [userProfile, setUserProfile] = useState(null);
  const [userRecipes, setUserRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (currentUser) {
        loadUserProfile();
        loadUserRecipes();
      }
    }, [currentUser])
  );

  const loadUserProfile = async () => {
    try {
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserProfile(userSnap.data());
        } else {
          // Create basic profile if doesn't exist
          setUserProfile({
            name: currentUser.displayName || 'User',
            email: currentUser.email,
            photoURL: currentUser.photoURL || null,
            bio: '',
            recipeCount: 0,
            followerCount: 0,
            followingCount: 0,
          });
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadUserRecipes = async () => {
    try {
      if (currentUser) {
        const q = query(collection(db, 'recipes'), where('userId', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        const recipes = [];
        querySnapshot.forEach((doc) => {
          const data = { id: doc.id, ...doc.data() };
          // Resolve image to a proper source (local require number or {uri:...})
          data.image = resolveImage(data);
          recipes.push(data);
        });
        setUserRecipes(recipes);
      }
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          onPress: async () => {
            console.log('ProfileScreen: user confirmed sign out');
            setLoggingOut(true);
            try {
              await logout();
              setLoggingOut(false);
              // Ensure we return to the welcome screen after logout
              try {
                navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
              } catch (navErr) {
                console.warn('Navigation reset after logout failed', navErr);
              }
            } catch (error) {
              setLoggingOut(false);
              console.error('ProfileScreen: logout error', error);
              Alert.alert('Error', 'Failed to sign out');
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  };

  const handleDeleteRecipe = (recipeId) => {
    Alert.alert('Delete Recipe', 'Are you sure you want to delete this recipe?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'recipes', recipeId));
            setUserRecipes(userRecipes.filter(r => r.id !== recipeId));
            Alert.alert('Success', 'Recipe deleted');
          } catch (error) {
            Alert.alert('Error', 'Failed to delete recipe');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Not logged in</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.photoContainer}>
            {userProfile?.photoURL ? (
              <Image source={{ uri: userProfile.photoURL }} style={styles.profilePhoto} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>No Photo</Text>
              </View>
            )}
          </View>

          <Text style={styles.name}>{userProfile?.name || 'User'}</Text>
          <Text style={styles.email}>{currentUser.email}</Text>

          {userProfile?.bio ? (
            <Text style={styles.bio}>{userProfile.bio}</Text>
          ) : (
            <Text style={styles.bioPlaceholder}>No bio added yet</Text>
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userRecipes.length}</Text>
              <Text style={styles.statLabel}>Recipes</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userProfile?.followerCount || 0}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userProfile?.followingCount || 0}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {/* Edit and Logout Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.logoutButton}
                onPress={async () => {
                  console.log('ProfileScreen: Sign Out button pressed');
                  setLoggingOut(true);
                  try {
                    await logout();
                    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
                  } catch (error) {
                    console.error('ProfileScreen: logout failed', error);
                    Alert.alert('Error', 'Failed to sign out');
                  } finally {
                    setLoggingOut(false);
                  }
                }}
              disabled={loggingOut}
            >
              {loggingOut ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.logoutButtonText}>Sign Out</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* User Recipes Section */}
        <View style={styles.recipesSection}>
          <Text style={styles.sectionTitle}>My Recipes ({userRecipes.length})</Text>

          {userRecipes.length > 0 ? (
            userRecipes.map((recipe) => (
              <View key={recipe.id} style={styles.recipeCard}>
                {recipe.image && (
                    <Image source={typeof recipe.image === 'object' || typeof recipe.image === 'number' ? recipe.image : resolveImage(recipe)} style={styles.recipeImage} />
                  )}
                <View style={styles.recipeInfo}>
                  <Text style={styles.recipeTitle} numberOfLines={1}>
                    {recipe.title}
                  </Text>
                  <Text style={styles.recipeDetail}>
                    {recipe.prepTime} • {recipe.difficulty}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteRecipe(recipe.id)}
                  style={styles.deleteIcon}
                >
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No recipes yet</Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('HomeTab', { screen: 'AddTab' })}
              >
                <Text style={styles.createButtonText}>Create your first recipe</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F7FB' },
  container: { flex: 1, paddingHorizontal: 16 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: '#EF4444', fontSize: 16 },

  // Profile Header
  profileHeader: {
    backgroundColor: '#fff',
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  photoContainer: {
    marginBottom: 16,
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#2563EB',
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#E5E7EB',
  },
  photoPlaceholderText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  bio: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  bioPlaceholder: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 16,
    fontStyle: 'italic',
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2563EB',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },

  // Buttons
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  editButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // Recipes Section
  recipesSection: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  recipeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recipeImage: {
    width: 80,
    height: 80,
    resizeMode: 'cover',
  },
  recipeInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  recipeDetail: {
    fontSize: 12,
    color: '#6B7280',
  },
  deleteIcon: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 20,
    color: '#EF4444',
    fontWeight: '600',
  },

  // Empty State
  emptyContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  createButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});