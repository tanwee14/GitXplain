// AuthContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithPopup,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  getAdditionalUserInfo,
} from "firebase/auth";
import { auth, githubProvider, googleProvider } from "../firebase/firebase";

// Create Auth context
const AuthContext = createContext();

// Custom hook to use AuthContext
export function useAuth() {
  return useContext(AuthContext);
}

// AuthProvider component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { uid, displayName, email, photoURL, provider, githubLogin? }
  const [loading, setLoading] = useState(true);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Basic user info from Firebase
      const base = {
        uid: fbUser.uid,
        displayName: fbUser.displayName,
        email: fbUser.email,
        photoURL: fbUser.photoURL,
        provider: fbUser.providerData?.[0]?.providerId,
      };

      // If provider is GitHub, get GitHub username from localStorage
      if (base.provider?.includes("github")) {
        const githubLogin = localStorage.getItem("github_login");
        setUser({ ...base, githubLogin });
      } else {
        setUser(base);
      }

      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Sign in with Google
  async function signInWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    const newUser = {
      uid: result.user.uid,
      displayName: result.user.displayName,
      email: result.user.email,
      photoURL: result.user.photoURL,
      provider: result.user.providerData?.[0]?.providerId,
    };
    setUser(newUser);
    return newUser;
  }

  // Sign in with GitHub
  async function signInWithGithub() {
    const result = await signInWithPopup(auth, githubProvider);

    // Try to get GitHub token
    let token = null;
    try {
      token = result?.credential?.accessToken ?? null;
    } catch (e) {
      token = githubProvider?.credentialFromResult(result)?.accessToken ?? null;
    }

    // Fetch GitHub profile if token exists
    let githubLogin = null;
    if (token) {
      const r = await fetch("https://api.github.com/user", {
        headers: { Authorization: `token ${token}` },
      });
      if (r.ok) {
        const profile = await r.json();
        githubLogin = profile.login; // GitHub username
        localStorage.setItem("github_login", githubLogin);
      }
    }

    const newUser = {
      uid: result.user.uid,
      displayName: result.user.displayName || githubLogin || result.user.email,
      email: result.user.email,
      photoURL: result.user.photoURL,
      provider: result.user.providerData?.[0]?.providerId,
      githubLogin,
    };

    setUser(newUser);
    return newUser;
  }

  // Sign out
  async function signOut() {
    await firebaseSignOut(auth);
    localStorage.removeItem("github_login");
    setUser(null);
  }

  // Context value
  const value = {
    user,
    loading,
    signInWithGoogle,
    signInWithGithub,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
