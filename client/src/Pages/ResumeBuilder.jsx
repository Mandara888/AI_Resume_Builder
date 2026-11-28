import {
  ArrowLeftIcon,
  User,
  FileText,
  BriefcaseIcon,
  GraduationCapIcon,
  StarIcon,
  FolderIcon,
  ArrowRightIcon,
  LayoutTemplate,
  Download,
  Check,
  Sparkles,
  Share2Icon,
  EyeIcon,
  EyeOffIcon
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../configs/api';
import PersonalInfoForm from '../components/Home/PersonalInfoForm';
import ResumePreview from '../components/Home/ResumePreview';
import ProfessionalSummary from '../components/Home/ProfessionalSummary';
import ExperienceForm from '../components/Home/ExperienceForm';
import EducationForm from '../components/Home/EducationForm';
import ProjectForm from '../components/Home/ProjectForm';
import SkillsForm from '../components/Home/SkillsForm';

const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const { token } = useSelector((state) => state.auth);

  const [resumeData, setResumeData] = useState({
    _id: '',
    title: '',
    personal_info: {
      full_name: '',
      email: '',
      phone: '',
      image: '',
      location: '',
      profession: '',
      linkedin: '',
      website: ''
    },
    professional_summary: '',
    experience: [],
    education: [],
    skills: [],
    project: [],
    template: 'classic',
    accent_color: '#10b981',
    public: false
  });

  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const sections = [
    { id: 'personal_info', name: 'Personal Info', shortName: 'Personal', icon: User },
    { id: 'professional_summary', name: 'Professional Summary', shortName: 'Summary', icon: FileText },
    { id: 'experience', name: 'Experience', shortName: 'Experience', icon: BriefcaseIcon },
    { id: 'education', name: 'Education', shortName: 'Education', icon: GraduationCapIcon },
    { id: 'project', name: 'Projects', shortName: 'Projects', icon: FolderIcon },
    { id: 'skills', name: 'Skills', shortName: 'Skills', icon: StarIcon }
  ];

  const accentColors = [
    { hex: '#10b981', name: 'Emerald' },
    { hex: '#3b82f6', name: 'Blue' },
    { hex: '#8b5cf6', name: 'Violet' },
    { hex: '#f43f5e', name: 'Rose' },
    { hex: '#f59e0b', name: 'Amber' },
    { hex: '#1e293b', name: 'Slate' }
  ];

  const templates = [
    { id: 'classic', label: 'Classic' },
    { id: 'modern', label: 'Modern' },
    { id: 'minimal', label: 'Minimal' },
    { id: 'minimal-image', label: 'Minimal Image' }
  ];

  const activeSection = sections[activeSectionIndex];

  const loadExistingResume = async () => {
    if (!resumeId || !token) return;

    try {
      const { data } = await api.get(`/api/resumes/get/${resumeId}`, {
        headers: { Authorization: token }
      });

      if (data.resume) {
        setResumeData((prev) => ({
          ...prev,
          ...data.resume,
          personal_info: {
            ...prev.personal_info,
            ...(data.resume.personal_info || {})
          }
        }));
        document.title = data.resume.title || 'Resume Builder';
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    loadExistingResume();
  }, [resumeId, token]);

  
  const handleSaveChanges = async () => {
    try {
      const updatedResumeData = structuredClone(resumeData);
      const formData = new FormData();

      if (resumeData.personal_info.image instanceof File) {
        formData.append('image', resumeData.personal_info.image);
        delete updatedResumeData.personal_info.image;
      }

      formData.append('resumeId', resumeId);
      formData.append('resumeData', JSON.stringify(updatedResumeData));

      const { data } = await api.put('/api/resumes/update', formData, {
        headers: { Authorization: token }
      });

      setResumeData(data.resume);
      toast.success(data.message || 'Saved successfully');
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const changeResumeVisibility = async () => {
    try {
      const newPublicStatus = !resumeData.public;
      await api.put(
        '/api/resumes/update',
        {
          resumeId,
          resumeData: { public: newPublicStatus }
        },
        {
          headers: { Authorization: token }
        }
      );

      setResumeData((prev) => ({ ...prev, public: newPublicStatus }));
      toast.success(
        newPublicStatus
          ? 'Resume is now public and shareable'
          : 'Resume set to private'
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const handleShare = async () => {
    const resumeUrl = `${window.location.origin}/view/${resumeId}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: resumeData.title || 'My Resume',
          text: 'Check out my resume',
          url: resumeUrl
        });
      } catch (error) {
        // User cancelled share dialog
      }
    } else {
      await navigator.clipboard.writeText(resumeUrl);
      toast.success('Public link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/80 text-gray-900 print:bg-white print:min-h-0">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-gray-200/80 px-4 sm:px-6 py-3 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back Link + Editable Resume Title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors shrink-0"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <span className="h-4 w-px bg-gray-200 shrink-0" />

            <input
              type="text"
              value={resumeData.title || ''}
              placeholder="Untitled Resume"
              onChange={(e) =>
                setResumeData((prev) => ({ ...prev, title: e.target.value }))
              }
              className="text-sm font-semibold text-gray-800 bg-transparent hover:bg-gray-100/80 focus:bg-white px-2 py-1 rounded-md border border-transparent focus:border-emerald-500 focus:outline-none truncate max-w-[160px] sm:max-w-[240px] transition-colors"
              title="Click to rename resume"
            />
          </div>

          {/* Right: Template Selector, Accent Swatches, Visibility/Share & PDF Export */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Template Selector */}
            <div className="flex items-center gap-1.5 bg-gray-100/90 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200/80 transition-colors">
              <LayoutTemplate className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <select
                value={resumeData.template}
                onChange={(e) =>
                  setResumeData((prev) => ({ ...prev, template: e.target.value }))
                }
                className="bg-transparent text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Accent Color Swatches */}
            <div className="hidden md:flex items-center gap-1.5 bg-gray-100/90 px-3 py-1.5 rounded-lg border border-gray-200/80">
              {accentColors.map((color) => {
                const isSelected = resumeData.accent_color === color.hex;
                return (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() =>
                      setResumeData((prev) => ({ ...prev, accent_color: color.hex }))
                    }
                    className={`w-4 h-4 rounded-full transition-all cursor-pointer ${
                      isSelected
                        ? 'scale-115 ring-2 ring-offset-2 ring-gray-400'
                        : 'hover:scale-110 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                );
              })}
            </div>

            {/* Share Button (visible only when public) */}
            {resumeData.public && (
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <Share2Icon className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            )}

            {/* Public / Private Toggle Button */}
            <button
              type="button"
              onClick={changeResumeVisibility}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                resumeData.public
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
              }`}
            >
              {resumeData.public ? (
                <>
                  <EyeIcon className="w-3.5 h-3.5" />
                  <span>Public</span>
                </>
              ) : (
                <>
                  <EyeOffIcon className="w-3.5 h-3.5" />
                  <span>Private</span>
                </>
              )}
            </button>

            {/* Download PDF Button */}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-800 active:scale-[0.98] transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 print:p-0 print:max-w-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANEL: Editor Card */}
          <div className="lg:col-span-5 lg:h-[768px] flex flex-col relative overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-sm print:hidden">
            {/* Top Animated Progress Line */}
            <div className="h-1 w-full bg-gray-100 shrink-0">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-green-600 transition-all duration-300 ease-out"
                style={{
                  width: `${((activeSectionIndex + 1) / sections.length) * 100}%`
                }}
              />
            </div>

            {/* Section Stepper Navigation */}
            <div className="px-5 pt-4 pb-3 border-b border-gray-100 space-y-3 shrink-0 bg-gray-50/40">
              {/* Clickable Stepper Pills */}
              <div className="grid grid-cols-6 gap-1.5">
                {sections.map((sec, idx) => {
                  const Icon = sec.icon;
                  const isActive = idx === activeSectionIndex;
                  const isCompleted = idx < activeSectionIndex;

                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveSectionIndex(idx)}
                      title={sec.name}
                      className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border text-[10px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-2xs'
                          : isCompleted
                          ? 'bg-white border-emerald-100 text-emerald-600 hover:bg-emerald-50/50'
                          : 'bg-white border-gray-200/70 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 mb-0.5" />
                      <span className="truncate w-full text-center">
                        {sec.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Section Header + Prev/Next */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <activeSection.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900">
                      {activeSection.name}
                    </h2>
                    <p className="text-[11px] text-gray-400">
                      Step {activeSectionIndex + 1} of {sections.length}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeSectionIndex === 0}
                    onClick={() =>
                      setActiveSectionIndex((prev) => Math.max(prev - 1, 0))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5" />
                    Prev
                  </button>

                  <button
                    type="button"
                    disabled={activeSectionIndex === sections.length - 1}
                    onClick={() =>
                      setActiveSectionIndex((prev) =>
                        Math.min(prev + 1, sections.length - 1)
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {activeSection.id === 'personal_info' && (
                <PersonalInfoForm
                  data={resumeData.personal_info}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      personal_info: updatedData
                    }))
                  }
                  removeBackground={removeBackground}
                  setRemoveBackground={setRemoveBackground}
                />
              )}

              {activeSection.id === 'professional_summary' && (
                <ProfessionalSummary
                  data={resumeData.professional_summary}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      professional_summary: updatedData
                    }))
                  }
                  setResumeData={setResumeData}
                />
              )}

              {activeSection.id === 'experience' && (
                <ExperienceForm
                  data={resumeData.experience}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      experience: updatedData
                    }))
                  }
                />
              )}

              {activeSection.id === 'education' && (
                <EducationForm
                  data={resumeData.education}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      education: updatedData
                    }))
                  }
                />
              )}

              {activeSection.id === 'project' && (
                <ProjectForm
                  data={resumeData.project}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      project: updatedData
                    }))
                  }
                />
              )}

              {activeSection.id === 'skills' && (
                <SkillsForm
                  data={resumeData.skills}
                  onChange={(updatedData) =>
                    setResumeData((prev) => ({
                      ...prev,
                      skills: updatedData
                    }))
                  }
                />
              )}
            </div>

            {/* Pinned Bottom Action Bar */}
            <div className="px-5 py-3.5 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-400">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                Live preview updates automatically
              </span>

              <button
                type="button"
                onClick={handleSaveChanges}
                className="w-full sm:w-auto ml-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg shadow-xs hover:bg-emerald-700 active:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all cursor-pointer"
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    Saved!
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </div>

         {/* RIGHT PANEL: Live A4 Preview */}
<div className="lg:col-span-7 flex flex-col items-center print:block print:w-full">
  <div className="w-full overflow-x-auto flex justify-center pb-4 print:overflow-visible print:pb-0">
    <div className="w-[532px] h-[752px] shrink-0 overflow-hidden rounded-lg shadow-xl ring-1 ring-gray-200/80 bg-white print:w-full print:h-auto print:overflow-visible print:shadow-none print:ring-0">
      <div className="w-[794px] min-h-[1123px] origin-top-left scale-[0.67] print:scale-100 print:w-full print:min-h-0">
        <ResumePreview
          data={resumeData}
          template={resumeData.template}
          accentColor={resumeData.accent_color}
        />
      </div>
    </div>
  </div>
</div>
        </div>
      </main>
    </div>
  );
};

export default ResumeBuilder;