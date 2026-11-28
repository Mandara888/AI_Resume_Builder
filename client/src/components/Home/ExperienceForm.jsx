import { Briefcase, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../configs/api';

const ExperienceForm = ({ data = [], onChange }) => {
  const { token } = useSelector((state) => state.auth);
  const [generatingIndex, setGeneratingIndex] = useState(-1);

  const addExperience = () => {
    const newExperience = {
      company: '',
      position: '',
      start_date: '',
      end_date: '',
      description: '',
      is_current: false,
    };
    onChange([...data, newExperience]);
  };

  const removeExperience = (index) => {
    const updatedData = data.filter((_, i) => i !== index);
    onChange(updatedData);
  };

  const updateExperience = (index, field, value) => {
    const updatedData = [...data];
    updatedData[index] = { ...updatedData[index], [field]: value };

    // Clear end_date if "Currently Working Here" is checked
    if (field === 'is_current' && value === true) {
      updatedData[index].end_date = '';
    }

    onChange(updatedData);
  };

  const generateDescription = async (index) => {
    setGeneratingIndex(index);
    const experience = data[index];
    const prompt = `Enhance this job description "${experience.description}" for the position of ${experience.position} at ${experience.company}`;

    try {
      const { data: resData } = await api.post(
        '/api/ai/enhance-job-des',
        { userContent: prompt },
        { headers: { Authorization: token } }
      );
      updateExperience(index, 'description', resData.enhancedContent);
      toast.success('Job description enhanced!');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setGeneratingIndex(-1);
    }
  };

  const inputClasses =
    'w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Professional Experience
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Add your relevant work history and achievements
          </p>
        </div>

        <button
          type="button"
          onClick={addExperience}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Experience
        </button>
      </div>

      {/* Empty State vs Experience Cards */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <div className="p-3 bg-white rounded-full shadow-xs border border-gray-100 mb-3">
            <Briefcase className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">
            No work experience added yet
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Click &ldquo;Add Experience&rdquo; above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((experience, index) => (
            <div
              key={index}
              className="p-5 bg-white border border-gray-200 rounded-xl shadow-2xs space-y-4"
            >
              {/* Card Header */}
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <h4 className="text-sm font-semibold text-gray-800">
                  Experience #{index + 1}
                </h4>
                <button
                  type="button"
                  onClick={() => removeExperience(index)}
                  title="Remove experience"
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Company
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google"
                    value={experience.company || ''}
                    onChange={(e) =>
                      updateExperience(index, 'company', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Position
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Frontend Developer"
                    value={experience.position || ''}
                    onChange={(e) =>
                      updateExperience(index, 'position', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Start Date
                  </label>
                  <input
                    type="month"
                    value={experience.start_date || ''}
                    onChange={(e) =>
                      updateExperience(index, 'start_date', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-gray-700">
                    End Date
                  </label>
                  <input
                    type="month"
                    disabled={experience.is_current}
                    value={experience.end_date || ''}
                    onChange={(e) =>
                      updateExperience(index, 'end_date', e.target.value)
                    }
                    className={inputClasses}
                  />
                </div>
              </div>

              {/* Checkbox */}
              <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={experience.is_current || false}
                  onChange={(e) =>
                    updateExperience(index, 'is_current', e.target.checked)
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                />
                <span>I currently work here</span>
              </label>

              {/* Job Description */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-gray-700">
                    Job Description
                  </label>
                  <button
                    type="button"
                    onClick={() => generateDescription(index)}
                    disabled={
                      generatingIndex === index ||
                      !experience.position ||
                      !experience.company
                    }
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 disabled:cursor-not-allowed"
                  >
                    {generatingIndex === index ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {generatingIndex === index ? 'Enhancing...' : 'Enhance with AI'}
                  </button>
                </div>

                <textarea
                  placeholder="Describe your responsibilities and achievements in this role..."
                  value={experience.description || ''}
                  onChange={(e) =>
                    updateExperience(index, 'description', e.target.value)
                  }
                  className={`${inputClasses} resize-y`}
                  rows="4"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExperienceForm;