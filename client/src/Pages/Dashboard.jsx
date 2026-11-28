import React, { useState, useEffect } from 'react';
import {
  CloudUploadIcon,
  FilePenLineIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UploadCloud,
  XIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../configs/api';
import toast from 'react-hot-toast';
import pdfToText from 'react-pdftotext';

const Dashboard = () => {
  const { user, token } = useSelector((state) => state.auth);

  const colors = ['#9333ea', '#d97706', '#dc2626', '#0284c7', '#16a34a'];
  const [allResumes, setAllResumes] = useState([]);
  const [showCreateResume, setShowCreateResume] = useState(false);
  const [showUploadResume, setShowUploadResume] = useState(false);
  const [title, setTitle] = useState('');
  const [resume, setResume] = useState(null);
  const [editResumeId, setEditResumeId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const loadAllResumes = async () => {
    if (!token) return;
    try {
      const { data } = await api.get('/api/users/resumes', {
        headers: { Authorization: token },
      });
      setAllResumes(data.resumes || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const createResume = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(
        '/api/resumes/create',
        { title },
        { headers: { Authorization: token } }
      );
      setAllResumes((prev) => [...prev, data.resume]);
      setTitle('');
      setShowCreateResume(false);
      navigate(`/app/builder/${data.resume._id}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const uploadResume = async (e) => {
    e.preventDefault();
    if (!resume) return toast.error('Please select a PDF file');
    setIsLoading(true);
    try {
      const resumeText = await pdfToText(resume);
      const { data } = await api.post(
        '/api/ai/upload-resume',
        { title, resumeText },
        { headers: { Authorization: token } }
      );
      setTitle('');
      setResume(null);
      setShowUploadResume(false);
      navigate(`/app/builder/${data.resumeId}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const editTitle = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(
        '/api/resumes/update',
        { resumeId: editResumeId, resumeData: { title } },
        { headers: { Authorization: token } }
      );
      setAllResumes((prev) =>
        prev.map((item) =>
          item._id === editResumeId ? { ...item, title } : item
        )
      );
      toast.success(data.message || 'Title updated');
      setEditResumeId('');
      setTitle('');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const deleteResume = async (resumeId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this resume?'
    );
    if (!confirmDelete) return;

    try {
      const { data } = await api.delete(`/api/resumes/delete/${resumeId}`, {
        headers: { Authorization: token },
      });
      setAllResumes((prev) => prev.filter((item) => item._id !== resumeId));
      toast.success(data.message || 'Resume deleted');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    loadAllResumes();
  }, [token]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent sm:hidden">
        Welcome{user?.fullname ? `, ${user.fullname}` : ''}
      </p>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => setShowCreateResume(true)}
          type="button"
          className="w-full bg-white sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-indigo-500 hover:shadow-lg transition-all duration-300 cursor-pointer"
        >
          <PlusIcon className="size-11 transition-all duration-300 p-2.5 bg-gradient-to-br from-indigo-300 to-indigo-500 text-white rounded-full" />
          <p className="text-sm group-hover:text-indigo-600 transition-all duration-300">
            Create Resume
          </p>
        </button>

        <button
          onClick={() => setShowUploadResume(true)}
          type="button"
          className="w-full bg-white sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 text-slate-600 border border-dashed border-slate-300 group hover:border-purple-500 hover:shadow-lg transition-all duration-300 cursor-pointer"
        >
          <CloudUploadIcon className="size-11 transition-all duration-300 p-2.5 bg-gradient-to-br from-purple-300 to-purple-500 text-white rounded-full" />
          <p className="text-sm group-hover:text-purple-600 transition-all duration-300">
            Upload Existing
          </p>
        </button>
      </div>

      <div>
        <hr className="border-slate-300 my-6 sm:w-[305px]" />
      </div>

      {/* Saved Resumes Grid */}
      <div className="grid grid-cols-2 sm:flex flex-wrap gap-4">
        {allResumes.map((item, index) => {
          const baseColor = colors[index % colors.length];
          return (
            <div
              key={item._id || index}
              onClick={() => navigate(`/app/builder/${item._id}`)}
              role="button"
              tabIndex={0}
              className="relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow-lg transition-all duration-300 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${baseColor}10, ${baseColor}40)`,
                borderColor: `${baseColor}40`,
              }}
            >
              <FilePenLineIcon
                className="size-7 group-hover:scale-105 transition-all"
                style={{ color: baseColor }}
              />
              <p
                className="text-sm group-hover:scale-105 transition-all px-2 text-center"
                style={{ color: baseColor }}
              >
                {item.title}
              </p>
              <p
                className="absolute bottom-1 text-[11px] text-slate-400 group-hover:text-slate-500 transition-all duration-300 px-2 text-center"
                style={{ color: `${baseColor}90` }}
              >
                Updated on {new Date(item.updatedAt).toLocaleDateString()}
              </p>
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-1 right-1 group-hover:flex items-center hidden"
              >
                <TrashIcon
                  className="size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors"
                  onClick={() => deleteResume(item._id)}
                />
                <PencilIcon
                  onClick={() => {
                    setEditResumeId(item._id);
                    setTitle(item.title);
                  }}
                  className="size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Resume Modal */}
      {showCreateResume && (
        <form
          onSubmit={createResume}
          onClick={() => {
            setShowCreateResume(false);
            setTitle('');
          }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-10 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-100 p-6 rounded-lg w-[90%] sm:w-[400px] relative shadow-xl"
          >
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Create New Resume
            </h2>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resume Title"
              className="bg-white w-full px-4 py-2 mb-4 rounded text-slate-600 placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
            <button
              type="submit"
              className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors cursor-pointer"
            >
              Create Resume
            </button>
            <XIcon
              className="size-7 p-1.5 hover:bg-slate-200 rounded text-slate-700 transition-colors absolute top-4 right-4 cursor-pointer"
              onClick={() => {
                setShowCreateResume(false);
                setTitle('');
              }}
            />
          </div>
        </form>
      )}

      {/* Upload Resume Modal */}
      {showUploadResume && (
        <form
          onSubmit={uploadResume}
          onClick={() => {
            if (!isLoading) {
              setShowUploadResume(false);
              setTitle('');
              setResume(null);
            }
          }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-10 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-100 p-6 rounded-lg w-[90%] sm:w-[400px] relative shadow-xl"
          >
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Upload Resume
            </h2>
            <input
              onChange={(e) => setTitle(e.target.value)}
              value={title}
              type="text"
              placeholder="Resume Title"
              className="bg-white w-full px-4 py-2 mb-4 rounded text-slate-600 placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
            <div>
              <label
                htmlFor="resume-file"
                className="block text-sm text-slate-600 mb-2 cursor-pointer"
              >
                Choose Resume File
                <div className="bg-white w-full px-4 py-6 mt-1 rounded text-slate-500 border border-dashed border-slate-300 hover:border-green-500 flex flex-col items-center justify-center gap-2 transition-colors">
                  {resume ? (
                    <p className="text-green-600 font-medium text-center break-all">
                      {resume.name}
                    </p>
                  ) : (
                    <>
                      <UploadCloud className="size-10 stroke-1 text-slate-400" />
                      <p className="text-sm">Click to upload PDF</p>
                    </>
                  )}
                </div>
              </label>
              <input
                id="resume-file"
                type="file"
                accept=".pdf"
                onChange={(e) => setResume(e.target.files[0])}
                className="hidden"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isLoading ? 'Uploading & Parsing...' : 'Upload Resume'}
            </button>
            <XIcon
              className="size-7 p-1.5 hover:bg-slate-200 rounded text-slate-700 transition-colors absolute top-4 right-4 cursor-pointer"
              onClick={() => {
                if (!isLoading) {
                  setShowUploadResume(false);
                  setTitle('');
                  setResume(null);
                }
              }}
            />
          </div>
        </form>
      )}

      {/* Edit Title Modal */}
      {editResumeId && (
        <form
          onSubmit={editTitle}
          onClick={() => {
            setEditResumeId('');
            setTitle('');
          }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-10 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-100 p-6 rounded-lg w-[90%] sm:w-[400px] relative shadow-xl"
          >
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Edit Resume Title
            </h2>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resume Title"
              className="bg-white w-full px-4 py-2 mb-4 rounded text-slate-600 placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
            <button
              type="submit"
              className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors cursor-pointer"
            >
              Save Title
            </button>
            <XIcon
              className="size-7 p-1.5 hover:bg-slate-200 rounded text-slate-700 transition-colors absolute top-4 right-4 cursor-pointer"
              onClick={() => {
                setEditResumeId('');
                setTitle('');
              }}
            />
          </div>
        </form>
      )}
    </div>
  );
};

export default Dashboard;