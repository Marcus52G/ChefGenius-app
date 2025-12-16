// context/AuthContext.js
import React, { createContext, useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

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
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (error) {
      console.error("Logout error:", error);
      setAuthError(error.message);
    }
  };

  const value = {
    currentUser,
    loading,
    logout,
    authError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
