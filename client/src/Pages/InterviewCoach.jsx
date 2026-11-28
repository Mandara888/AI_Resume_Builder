import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import api from '../configs/api';
import toast from 'react-hot-toast';

const InterviewCoach = () => {
  const { token } = useSelector((state) => state.auth);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [interviewType, setInterviewType] = useState('Project Deep-Dive');
  const [jobRole, setJobRole] = useState('Full Stack Developer');

  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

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
        toast.error('Failed to load your resumes');
      }
    };
    if (token) fetchResumes();
  }, [token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Stop active mic stream if user leaves page
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const sendMessage = async (textToSend, isInitial = false) => {
    if (!textToSend.trim() || !selectedResume) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }

    const updatedMessages = isInitial
      ? [{ role: 'user', content: textToSend }]
      : [...messages, { role: 'user', content: textToSend }];

    if (!isInitial) setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post(
        '/api/ai/interview-coach',
        {
          resumeId: selectedResume,
          messages: updatedMessages,
          interviewType,
          jobRole,
        },
        { headers: { Authorization: token } }
      );

      setMessages((prev) => [
        ...(isInitial ? [] : prev),
        { role: 'assistant', content: data.reply },
      ]);
      setStarted(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error contacting AI Coach');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    setMessages([]);
    sendMessage('Start interview', true);
  };

  const handleVoiceInput = () => {
    // Allow clicking Mic again to stop listening
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return toast.error('Voice input not supported in this browser');
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US'; // Better recognition for tech/CS terms
    recognition.continuous = false; // Prevents overlapping phrase duplication
    recognition.interimResults = false; // Waits for final phrase instead of firing 3x
    recognition.maxAlternatives = 1;

    let hasProcessed = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (event) => {
      setListening(false);
      recognitionRef.current = null;
      if (event.error === 'no-speech') {
        toast.error('No speech detected. Speak closer to the mic.');
      } else if (event.error !== 'aborted') {
        toast.error(`Mic error: ${event.error}`);
      }
    };

    recognition.onresult = (event) => {
      if (hasProcessed) return;
      const lastResultIndex = event.results.length - 1;
      const result = event.results[lastResultIndex];

      if (result.isFinal) {
        hasProcessed = true;
        const transcript = result[0].transcript.trim();
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognition.start();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-80px)]">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4 shadow-sm flex flex-wrap items-center gap-3">
        <select
          value={selectedResume}
          onChange={(e) => setSelectedResume(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          {resumes.map((r) => (
            <option key={r._id} value={r._id}>
              {r.title || 'Untitled Resume'}
            </option>
          ))}
        </select>

        <select
          value={interviewType}
          onChange={(e) => setInterviewType(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="Project Deep-Dive">Project Deep-Dive</option>
          <option value="Technical & Core CS">Technical & Core CS</option>
          <option value="HR & Behavioral">HR & Behavioral (STAR)</option>
        </select>

        <input
          type="text"
          value={jobRole}
          onChange={(e) => setJobRole(e.target.value)}
          placeholder="Target Role (e.g. SDE Intern)"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />

        <button
          onClick={handleStart}
          disabled={loading || !selectedResume}
          className="ml-auto bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50 transition"
        >
          {started ? 'Restart Interview' : 'Start Interview'}
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
        {!started && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500">
            <h2 className="text-lg font-semibold text-slate-700">
              AI Mock Interview Coach
            </h2>
            <p className="text-sm max-w-md mt-1">
              Select a resume above and click Start. The AI will ask tailored questions based on your projects and score your answers live.
            </p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-green-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-400">
              Interviewer is typing...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      {started && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="mt-3 flex gap-2"
        >
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`px-3.5 py-2.5 rounded-xl border text-sm font-medium transition ${
              listening
                ? 'bg-red-50 border-red-400 text-red-600'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Speak Answer"
          >
            {listening ? 'Stop' : 'Mic'}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your answer or ask for a hint..."
            disabled={loading}
            className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-6 py-2.5 rounded-xl disabled:opacity-50 transition"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
};

export default InterviewCoach;