"use client";

import React, { useState, useCallback } from "react";
import { useFamily, FamilyPreference } from "@/app/context/FamilyContext";

export function FamilyMemberForm() {
  const { addMember } = useFamily();
  const [name, setName] = useState("");
  const [activeTab, setActiveTab] = useState<"allergy" | "dislike" | "favorite">("allergy");
  const [newPreference, setNewPreference] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim()) return;
      addMember(name.trim(), []);
      setName("");
      setNewPreference("");
    },
    [name, addMember]
  );

  return (
    <form onSubmit={handleSubmit} className="family-member-form">
      <h3 className="family-form-title">Add Family Member</h3>
      <div className="family-form-field">
        <label htmlFor="member-name" className="family-form-label">
          Name
        </label>
        <input
          id="member-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mum, Dad, Sam"
          className="family-form-input"
          required
        />
      </div>
      <button type="submit" className="family-form-btn">
        Add Member
      </button>
    </form>
  );
}

export function PreferenceTag({
  preference,
  onRemove,
}: {
  preference: FamilyPreference;
  onRemove: () => void;
}) {
  const typeColors: Record<FamilyPreference["type"], string> = {
    allergy: "#ff6b6b",
    dislike: "#ffa726",
    favorite: "#66bb6a",
  };

  return (
    <span className="preference-tag" style={{ backgroundColor: typeColors[preference.type] }}>
      {preference.label}
      <button type="button" className="preference-tag-remove" onClick={onRemove}>
        &times;
      </button>
    </span>
  );
}

export function PreferenceForm({
  memberId,
  onAdd,
}: {
  memberId: string;
  onAdd: (preference: Omit<FamilyPreference, "id">) => void;
}) {
  const [activeTab, setActiveTab] = useState<FamilyPreference["type"]>("allergy");
  const [label, setLabel] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!label.trim()) return;
      onAdd({ type: activeTab, label: label.trim() });
      setLabel("");
    },
    [label, activeTab, onAdd]
  );

  return (
    <form onSubmit={handleSubmit} className="preference-form">
      <div className="preference-form-tabs">
        {(["allergy", "dislike", "favorite"] as const).map((type) => (
          <button
            key={type}
            type="button"
            className={`preference-form-tab ${activeTab === type ? "active" : ""}`}
            onClick={() => setActiveTab(type)}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
      <div className="preference-form-field">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={`e.g. peanuts, shellfish, spicy`}
          className="preference-form-input"
          required
        />
        <button type="submit" className="preference-form-btn">
          +
        </button>
      </div>
    </form>
  );
}
