import React from 'react';
import { Plus, Trash2, GraduationCap } from 'lucide-react';

const EducationForm = ({ data = [], onChange }) => {
  const addEducation = () => {
    const newEducation = {
      institution: '',
      degree: '',
      field: '',
      graduation_date: '',
      gpa: '',
    };
    onChange([...data, newEducation]);
  };

  const removeEducation = (index) => {
    const updatedData = data.filter((_, i) => i !== index);
    onChange(updatedData);
  };

  const updateEducation = (index, field, value) => {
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
          <h3 className="text-base font-semibold text-gray-900">Education</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Add your educational background and qualifications
          </p>
        </div>

        <button
          type="button"
          onClick={addEducation}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Education
        </button>
      </div>

      {/* Empty State vs Education Cards */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <div className="p-3 bg-white rounded-full shadow-xs border border-gray-100 mb-3">
            <GraduationCap className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            No education added yet
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Click &ldquo;Add Education&rdquo; above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((education, index) => (
            <div
              key={index}
              className="p-5 bg-white border border-gray-200 rounded-xl shadow-2xs space-y-4"
            >
              {/* Card Header */}
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-800">
                  Education #{index + 1}
                </h4>
                <button
                  type="button"
                  onClick={() => removeEducation(index)}
                  title="Remove education"
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Institution
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. University of Mumbai"
                    value={education.institution || ''}
                    onChange={(e) =>
                      updateEducation(index, 'institution', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Degree
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bachelor of Technology (B.Tech)"
                    value={education.degree || ''}
                    onChange={(e) =>
                      updateEducation(index, 'degree', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Field of Study
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    value={education.field || ''}
                    onChange={(e) =>
                      updateEducation(index, 'field', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Graduation Date
                  </label>
                  <input
                    type="month"
                    value={education.graduation_date || ''}
                    onChange={(e) =>
                      updateEducation(index, 'graduation_date', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    GPA / CGPA <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 9.0 / 10"
                    value={education.gpa || ''}
                    onChange={(e) =>
                      updateEducation(index, 'gpa', e.target.value)
                    }
                    className={inputClasses}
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

export default EducationForm;