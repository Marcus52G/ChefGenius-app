// context/AuthContext.js
import React, { createContext, useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    if (!auth) {
      console.error("❌ Auth service not initialized");
      setAuthError("Authentication service not available");
      setLoading(false);
      return;
    }

    console.log("✅ Setting up auth listener");
    let unsubscribe = null;

    try {
      unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          console.log("Auth state changed:", user ? user.email : "No user");
          setCurrentUser(user);
          // if a real user is present, ensure guest flag is cleared
          if (user) setIsGuest(false);
          setLoading(false);
          setAuthError(null);
        },
        (error) => {
          console.error("Auth state error:", error.code, error.message);
          setAuthError(error.message);
          setLoading(false);
        }
      );
    } catch (error) {
      console.error("Auth listener setup error:", error);
      setAuthError(error.message);
      setLoading(false);
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const logout = async () => {
    console.log('AuthContext: logout called');
    try {
      if (!auth) {
        console.error('AuthContext: auth is not initialized');
        setAuthError('Authentication not initialized');
        return;
      }
      await signOut(auth);
      console.log('AuthContext: signOut succeeded');
      setCurrentUser(null);
      setIsGuest(false);
    } catch (error) {
      console.error('AuthContext: Logout error:', error);
      setAuthError(error.message || String(error));
      throw error;
    }
  };

  const signInAsGuest = () => {
    setIsGuest(true);
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    loading,
    logout,
    authError,
    isGuest,
    signInAsGuest,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
