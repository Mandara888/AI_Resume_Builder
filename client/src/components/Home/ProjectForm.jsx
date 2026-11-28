import React from 'react';
import { FolderGit2, Plus, Trash2 } from 'lucide-react';

const ProjectForm = ({ data = [], onChange }) => {
  const addProject = () => {
    const newProject = {
      name: '',
      type: '',
      description: '',
    };
    onChange([...data, newProject]);
  };

  const removeProject = (index) => {
    const updatedData = data.filter((_, i) => i !== index);
    onChange(updatedData);
  };

  const updateProject = (index, field, value) => {
    const updatedData = [...data];
    updatedData[index] = { ...updatedData[index], [field]: value };
    onChange(updatedData);
  };

  const inputClasses =
    'w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Projects</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Showcase your personal, academic, or professional projects
          </p>
        </div>

        <button
          type="button"
          onClick={addProject}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {/* Empty State vs Project Cards */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <div className="p-3 bg-white rounded-full shadow-xs border border-gray-100 mb-3">
            <FolderGit2 className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            No projects added yet
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Click &ldquo;Add Project&rdquo; above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((project, index) => (
            <div
              key={index}
              className="p-5 bg-white border border-gray-200 rounded-xl shadow-2xs space-y-4"
            >
              {/* Card Header */}
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-800">
                  Project #{index + 1}
                </h4>
                <button
                  type="button"
                  onClick={() => removeProject(index)}
                  title="Remove project"
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Project Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AI Resume Builder"
                    value={project.name || ''}
                    onChange={(e) =>
                      updateProject(index, 'name', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Project Type
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Web Application, Open Source"
                    value={project.type || ''}
                    onChange={(e) =>
                      updateProject(index, 'type', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700">
                    Project Description
                  </label>
                  <textarea
                    placeholder="Describe what you built, technologies used, and key outcomes..."
                    rows={4}
                    value={project.description || ''}
                    onChange={(e) =>
                      updateProject(index, 'description', e.target.value)
                    }
                    className={`${inputClasses} resize-y`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectForm;