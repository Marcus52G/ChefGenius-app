// App.js
import React from "react";

import { RecipeProvider } from "./context/RecipeContext";
import { AuthProvider } from "./context/AuthContext";

import AppNavigator from "./navigation/Appnavigator";



export default function App() {
   return (    
    <AuthProvider>
      <RecipeProvider>
        <AppNavigator />
      </RecipeProvider>
    </AuthProvider>
  );
}