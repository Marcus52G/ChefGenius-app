import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://10.0.2.2:5000/api'; // Android emulator
// For physical device, use your machine IP: http://192.168.x.x:5000/api

const api = {
  // Auth endpoints
  signup: async (name, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await response.json();
    if (response.ok) {
      await AsyncStorage.setItem('userToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
    }
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  signin: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (response.ok) {
      await AsyncStorage.setItem('userToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
    }
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  logout: async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
  },

  // Recipe endpoints
  getRecipes: async () => {
    const response = await fetch(`${API_BASE_URL}/recipes`);
    return response.json();
  },

  getRecipeById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/recipes/${id}`);
    return response.json();
  },

  createRecipe: async (recipe) => {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${API_BASE_URL}/recipes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(recipe),
    });
    const data = await response.json();
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  updateRecipe: async (id, recipe) => {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${API_BASE_URL}/recipes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(recipe),
    });
    const data = await response.json();
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  deleteRecipe: async (id) => {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${API_BASE_URL}/recipes/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json();
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  // Comment endpoints
  getComments: async (recipeId) => {
    const response = await fetch(`${API_BASE_URL}/comments/recipe/${recipeId}`);
    return response.json();
  },

  addComment: async (text, recipeId, author) => {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${API_BASE_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ text, recipeId, author }),
    });
    const data = await response.json();
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },

  deleteComment: async (commentId) => {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${API_BASE_URL}/comments/${commentId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json();
    return { success: response.ok, data, error: !response.ok ? data.message : null };
  },
};

export default api;
