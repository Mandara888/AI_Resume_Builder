import React, { useState } from 'react';
import { Plus, Sparkles, X } from 'lucide-react';

const SkillsForm = ({ data = [], onChange }) => {
  const [newSkill, setNewSkill] = useState('');

  // Safely ensure skillsList is always an array
  const skillsList = Array.isArray(data) ? data : [];

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;

    const alreadyExists = skillsList.some(
      (skill) => skill.toLowerCase() === trimmed.toLowerCase()
    );

    if (!alreadyExists && typeof onChange === 'function') {
      onChange([...skillsList, trimmed]);
      setNewSkill('');
    }
  };

  const removeSkill = (indexToRemove) => {
    if (typeof onChange === 'function') {
      onChange(skillsList.filter((_, index) => index !== indexToRemove));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h3 className="text-base font-semibold text-gray-900">Skills</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Add your technical and soft skills
        </p>
      </div>

      {/* Input + Add Button */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter a skill (e.g. JavaScript, Leadership)"
          className="flex-1 px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors"
          onChange={(e) => setNewSkill(e.target.value)}
          value={newSkill}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={addSkill}
          disabled={!newSkill.trim()}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Skills Pills vs Empty State */}
      {skillsList.length > 0 ? (
        <div className="flex flex-wrap gap-2 p-4 bg-white border border-gray-200 rounded-xl">
          {skillsList.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-medium"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(index)}
                title={`Remove ${skill}`}
                className="p-0.5 text-emerald-600 hover:text-red-600 hover:bg-emerald-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <div className="p-3 bg-white rounded-full shadow-xs border border-gray-100 mb-3">
            <Sparkles className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            No skills added yet
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Type a skill above and press Enter or click &ldquo;Add&rdquo;.
          </p>
        </div>
      )}

      {/* Tip Callout */}
      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-xs text-green-800 leading-relaxed">
          <strong>Tip:</strong> Add 8–10 relevant skills. Include a mix of
          technical skills (programming languages, frameworks, tools) and soft
          skills (leadership, communication, problem-solving).
        </p>
      </div>
    </div>
  );
};

export default SkillsForm;