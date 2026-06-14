"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface FamilyPreference {
  id: string;
  type: "allergy" | "dislike" | "favorite";
  label: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  preferences: FamilyPreference[];
}

interface FamilyContextType {
  members: FamilyMember[];
  addMember: (name: string, preferences: Omit<FamilyPreference, "id">[]) => void;
  removeMember: (memberId: string) => void;
  addPreference: (memberId: string, preference: Omit<FamilyPreference, "id">) => void;
  removePreference: (memberId: string, preferenceId: string) => void;
}

const STORAGE_KEY = "family-preferences";

function loadFromStorage(): FamilyMember[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(members: FamilyMember[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export function FamilyProvider({ children }: { children: React.ReactNode }) {
  const [members, setMembers] = useState<FamilyMember[]>(loadFromStorage);

  useEffect(() => {
    saveToStorage(members);
  }, [members]);

  const addMember = useCallback((name: string, preferences: Omit<FamilyPreference, "id">[]) => {
    const newMember: FamilyMember = {
      id: crypto.randomUUID(),
      name,
      preferences: preferences.map((p) => ({ ...p, id: crypto.randomUUID() })),
    };
    setMembers((prev) => [...prev, newMember]);
  }, []);

  const removeMember = useCallback((memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  }, []);

  const addPreference = useCallback((memberId: string, preference: Omit<FamilyPreference, "id">) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, preferences: [...m.preferences, { ...preference, id: crypto.randomUUID() }] }
          : m
      )
    );
  }, []);

  const removePreference = useCallback((memberId: string, preferenceId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, preferences: m.preferences.filter((p) => p.id !== preferenceId) }
          : m
      )
    );
  }, []);

  return (
    <FamilyContext.Provider
      value={{ members, addMember, removeMember, addPreference, removePreference }}
    >
      {children}
    </FamilyContext.Provider>
  );
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error("useFamily must be used within FamilyProvider");
  return ctx;
}
