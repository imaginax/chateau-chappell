"use client";

import React, { useState } from "react";
import { useFamily, FamilyMember } from "@/app/context/FamilyContext";
import { PreferenceTag, PreferenceForm } from "./FamilyMemberForm";

export function FamilyMemberList() {
  const { members, removeMember, addPreference, removePreference } = useFamily();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (members.length === 0) {
    return (
      <div className="family-empty">
        <p>No family members added yet.</p>
        <p className="family-empty-hint">Add a member above to get started.</p>
      </div>
    );
  }

  return (
    <div className="family-member-list">
      {members.map((member) => (
        <div key={member.id} className="family-member-card">
          <div className="family-member-header">
            <h4 className="family-member-name">{member.name}</h4>
            <button
              type="button"
              className="family-member-toggle"
              onClick={() => setExpandedId(expandedId === member.id ? null : member.id)}
            >
              {expandedId === member.id ? "−" : "+"}
            </button>
            <button
              type="button"
              className="family-member-delete"
              onClick={() => removeMember(member.id)}
            >
              ×
            </button>
          </div>

          <div className="family-member-preferences">
            {member.preferences.map((pref) => (
              <PreferenceTag
                key={pref.id}
                preference={pref}
                onRemove={() => removePreference(member.id, pref.id)}
              />
            ))}
          </div>

          {expandedId === member.id && (
            <div className="family-member-expanded">
              <PreferenceForm
                memberId={member.id}
                onAdd={(preference) => addPreference(member.id, preference)}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
