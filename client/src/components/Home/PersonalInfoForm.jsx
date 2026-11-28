import React, { useMemo, useEffect, useState, useRef } from 'react';
import {
  User,
  UserIcon,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Link as LinkIcon,
  Globe,
  Loader2,
} from 'lucide-react';
import { removeBackground as stripBg } from '@imgly/background-removal';
import toast from 'react-hot-toast';

const fields = [
  { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', icon: User, required: true },
  { key: 'profession', label: 'Profession / Role', type: 'text', placeholder: 'e.g. Full Stack Developer', icon: Briefcase },
  { key: 'email', label: 'Email Address', type: 'email', placeholder: 'Enter your email', icon: Mail, required: true },
  { key: 'phone', label: 'Phone Number', type: 'tel', placeholder: 'Enter your phone number', icon: Phone },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'City, Country', icon: MapPin },
  { key: 'linkedin', label: 'LinkedIn Profile', type: 'url', placeholder: 'https://linkedin.com/in/...', icon: LinkIcon },
  { key: 'website', label: 'Portfolio Website', type: 'url', placeholder: 'https://yourportfolio.com', icon: Globe },
];

const PersonalInfoForm = ({ data, onChange, removeBackground, setRemoveBackground }) => {
  const [removingBg, setRemovingBg] = useState(false);
  const originalFileRef = useRef(null);

  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const previewUrl = useMemo(() => {
    if (!data?.image) return null;
    if (typeof data.image === 'string') return data.image;
    if (data.image instanceof File) return URL.createObjectURL(data.image);
    return null;
  }, [data?.image]);

  useEffect(() => {
    return () => {
      if (previewUrl && data?.image instanceof File) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl, data?.image]);

  const processBackgroundRemoval = async (file, shouldRemove) => {
    if (!shouldRemove) {
      if (originalFileRef.current) {
        handleChange('image', originalFileRef.current);
      }
      return;
    }

    try {
      setRemovingBg(true);
      const blob = await stripBg(file);
      const cleanFile = new File([blob], 'profile-nobg.png', { type: 'image/png' });
      handleChange('image', cleanFile);
      toast.success('Background removed!');
    } catch (error) {
      console.error('BG Removal Error:', error);
      toast.error('Could not remove background from this image');
      setRemoveBackground(false);
    } finally {
      setRemovingBg(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    originalFileRef.current = file;
    handleChange('image', file);

    if (removeBackground) {
      await processBackgroundRemoval(file, true);
    }
  };

  const handleToggleRemoveBg = async () => {
    const nextState = !removeBackground;
    setRemoveBackground(nextState);

    const source = originalFileRef.current || data?.image;
    if (!source) return;

    await processBackgroundRemoval(source, nextState);
  };

  return (
    <div>
      <h3 className="text-base font-medium text-gray-900">Personal Information</h3>
      <p className="text-sm text-gray-600">Get started by filling in your personal details.</p>

      {/* Image Upload & Remove Background Toggle */}
      <div className="flex items-center gap-4 mt-4">
        <label htmlFor="image-upload" className="flex items-center gap-3 cursor-pointer relative">
          {previewUrl ? (
            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-gray-300 bg-slate-100 shrink-0">
              <img
                src={previewUrl}
                alt="Profile"
                className={`w-full h-full object-cover transition-opacity ${
                  removingBg ? 'opacity-40' : 'opacity-100'
                }`}
              />
              {removingBg && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                  <Loader2 className="w-5 h-5 text-green-600 animate-spin" />
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                <UserIcon className="w-7 h-7 text-gray-600" />
              </div>
              <span className="text-sm text-gray-700">Upload your image</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            id="image-upload"
            disabled={removingBg}
            onChange={handleFileSelect}
          />
        </label>

        {data?.image && (
          <div className="flex flex-col gap-1 text-sm">
            <p className="text-gray-700">
              {removingBg ? 'Removing background...' : 'Remove Background'}
            </p>
            <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={removeBackground}
                disabled={removingBg}
                onChange={handleToggleRemoveBg}
              />
              <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 peer-disabled:opacity-50 transition-colors duration-200" />
              <span className="dot absolute left-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4" />
            </label>
          </div>
        )}
      </div>

      {/* Form Fields */}
      <div className="space-y-3 mt-5">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div key={field.key}>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
                <Icon className="w-4 h-4 text-gray-500" />
                <span>{field.label}</span>
                {field.required && <span className="text-red-500">*</span>}
              </label>
              <input
                type={field.type}
                value={data?.[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-green-500"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PersonalInfoForm;