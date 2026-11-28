import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../configs/api';
import toast from 'react-hot-toast';

const OutreachHub = () => {
  const { token } = useSelector((state) => state.auth);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [type, setType] = useState('cover_letter');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState({ subject: '', content: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const { data } = await api.get('/api/users/resumes', {
          headers: { Authorization: token },
        });
        const list = data.resumes || data || [];
        setResumes(list);
        if (list.length > 0) setSelectedResume(list[0]._id);
      } catch (error) {
        toast.error('Failed to load resumes');
      }
    };
    if (token) fetchResumes();
  }, [token]);

  const handleGenerate = async () => {
    if (!jobDescription.trim() || !selectedResume) {
      return toast.error('Please select a resume and paste a Job Description');
    }
    setLoading(true);
    try {
      const { data } = await api.post(
        '/api/ai/generate-outreach',
        { resumeId: selectedResume, jobDescription, type, companyName },
        { headers: { Authorization: token } }
      );
      setResult(data);
      toast.success('Generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const fullText =
      type === 'cold_email'
        ? `Subject: ${result.subject}\n\n${result.content}`
        : result.content;
    navigator.clipboard.writeText(fullText);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        AI Cover Letter & Cold Outreach
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        Generate tailored cover letters or recruiter messages directly from your saved resumes.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Input Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Select Resume
            </label>
            <select
              value={selectedResume}
              onChange={(e) => setSelectedResume(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.title || 'Untitled Resume'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType('cover_letter')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                type === 'cover_letter'
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Cover Letter
            </button>
            <button
              type="button"
              onClick={() => setType('cold_email')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                type === 'cold_email'
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Cold Email / LinkedIn
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Company Name (Optional)
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Google, Razorpay..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Target Job Description
            </label>
            <textarea
              rows={7}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job requirements here..."
              className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-green-500"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !jobDescription.trim()}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg text-sm disabled:opacity-50 transition"
          >
            {loading ? 'Generating...' : 'Generate Draft'}
          </button>
        </div>

        {/* Right Output Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <span className="text-sm font-semibold text-slate-700">
              Generated Output
            </span>
            {result.content && (
              <button
                onClick={handleCopy}
                className="text-xs font-medium text-green-600 hover:underline"
              >
                Copy Text
              </button>
            )}
          </div>

          {result.content ? (
            <div className="space-y-3 flex-1 flex flex-col">
              {type === 'cold_email' && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Subject</label>
                  <input
                    type="text"
                    value={result.subject}
                    onChange={(e) => setResult({ ...result, subject: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium"
                  />
                </div>
              )}
              <textarea
                value={result.content}
                onChange={(e) => setResult({ ...result, content: e.target.value })}
                className="w-full flex-1 min-h-[300px] border border-slate-200 rounded-lg p-3 text-sm leading-relaxed text-slate-800 bg-slate-50 focus:outline-none"
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 text-center">
              Your tailored draft will appear here. You can edit it directly before copying.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutreachHub;