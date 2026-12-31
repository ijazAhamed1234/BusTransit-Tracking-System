"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { onValue, ref } from "firebase/database";
import { APP_CONFIG } from "@/lib/constants";
import {
  getFirebaseClientAuth,
  getFirebaseClientDatabase,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isFirebaseMode: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isFirebaseMode = !APP_CONFIG.isDemoMode && isFirebaseClientConfigured();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseMode);

  useEffect(() => {
    if (!isFirebaseMode) return;

    const auth = getFirebaseClientAuth();
    const db = getFirebaseClientDatabase();
    if (!auth) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setFirebaseUser(user);

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      if (db) {
        unsubProfile = onValue(
          ref(db, `users/${user.uid}`),
          (snap) => {
            if (snap.exists()) {
              setProfile(snap.val() as UserProfile);
            } else {
              setProfile(null);
            }
            setLoading(false);
          },
          () => {
            setLoading(false);
          }
        );
      } else {
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, [isFirebaseMode]);

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, isFirebaseMode }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
