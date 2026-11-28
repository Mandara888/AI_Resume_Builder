import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../configs/api';

const ProfessionalSummary = ({ data, onChange }) => {
  const summaryText = typeof data === 'string' ? data : '';
  const { token } = useSelector((state) => state.auth);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSummary = async () => {
    if (!summaryText.trim()) {
      return toast.error('Please write a brief summary first to enhance');
    }

    try {
      setIsGenerating(true);
      const prompt = `enhance my professional summary "${summaryText}"`;
      const response = await api.post(
        '/api/ai/enhance-pro-sum',
        { userContent: prompt },
        { headers: { Authorization: token } }
      );
      onChange(response.data.enhancedContent);
      toast.success('Summary enhanced!');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            Professional Summary
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Write 2–4 sentences highlighting your key experience, strengths, and career goals.
          </p>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={generateSummary}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isGenerating ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          {isGenerating ? 'Enhancing...' : 'AI Enhance'}
        </button>
      </div>

      {/* Textarea */}
      <div>
        <textarea
          rows={6}
          value={summaryText}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., Results-driven Full Stack Developer with 3+ years of experience building scalable web applications using React and Node.js..."
          className="w-full p-3.5 text-sm text-gray-800 bg-slate-50/60 border border-gray-200 rounded-xl leading-relaxed placeholder:text-gray-400 focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none transition-all resize-none"
        />

        <div className="flex items-center justify-between text-xs text-gray-400 mt-2 px-1">
          <span>Tip: Keep it concise (300–500 characters works best on A4).</span>
          <span>{summaryText.length} chars</span>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalSummary;