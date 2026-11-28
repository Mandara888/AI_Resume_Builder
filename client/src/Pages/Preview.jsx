import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { dummyResumeData } from '../assets/assets';
import ResumePreview from '../components/Home/ResumePreview';
import Loader from '../components/Home/Loader';
import { ArrowLeftIcon } from 'lucide-react';

const Preview = () => {
  const { resumeId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [resumeData, setResumeData] = useState(null);

  useEffect(() => {
    const loadResume = async () => {
      const foundResume =
        dummyResumeData.find((resume) => resume._id === resumeId) || null;
      setResumeData(foundResume);
      setIsLoading(false);
    };

    loadResume();
  }, [resumeId]);

  if (isLoading) {
    return <Loader />;
  }

  return resumeData ? (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <ResumePreview
          data={resumeData}
          template={resumeData.template}
          accentColor={resumeData.accent_color}
          classes="py-4 bg-white shadow-md"
        />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-slate-50">
      <p className="text-3xl sm:text-5xl font-semibold text-slate-600">
        Resume not found!!
      </p>
      <p className="text-sm text-slate-400 mt-2">
        The resume you&apos;re looking for doesn&apos;t exist or may have been removed.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 hover:shadow-[0_0_25px_rgba(59,130,246,0.85)] transition-colors"
      >
        <ArrowLeftIcon className="size-4" />
        Go to home page
      </Link>
    </div>
  );
};

export default Preview;