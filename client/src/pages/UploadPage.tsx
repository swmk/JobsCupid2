import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { uploadResume, parseResume, matchJobs } from '../services/api';

type ProcessingStep = 'idle' | 'uploading' | 'parsing' | 'matching' | 'complete';

export default function UploadPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<ProcessingStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setError(null);

    try {
      // Step 1: Upload
      setStep('uploading');
      const uploadResult = await uploadResume(file);

      // Step 2: Parse
      setStep('parsing');
      await parseResume(uploadResult.resumeId);

      // Step 3: Match
      setStep('matching');
      const matchResult = await matchJobs(uploadResult.resumeId);

      // Complete
      setStep('complete');
      setTimeout(() => {
        navigate(`/results/${uploadResult.resumeId}`, {
          state: { matches: matchResult.matches },
        });
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setStep('idle');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: step !== 'idle',
  });

  const getStepMessage = () => {
    switch (step) {
      case 'uploading':
        return 'Uploading and extracting text';
      case 'parsing':
        return 'Parsing resume with AI';
      case 'matching':
        return 'Matching to jobs';
      case 'complete':
        return 'Complete';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-semibold text-[#1d1d1f] mb-4 tracking-tight">
            Upload Your Resume
          </h1>
          <p className="text-xl text-[#6e6e73] mb-2">
            Let AI find your perfect job matches
          </p>
          <p className="text-sm text-[#86868b]">
            Supports PDF or DOCX • Max 5MB
          </p>
        </div>

        {/* Upload Zone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-3xl p-20 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-[#0071e3] bg-[#0071e3]/5'
              : step === 'idle'
              ? 'border-black/10 hover:border-[#0071e3] hover:bg-white bg-white/80 backdrop-blur-xl shadow-sm'
              : 'border-black/5 bg-[#f5f5f7] cursor-not-allowed opacity-75'
          }`}
        >
          <input {...getInputProps()} />
          {step === 'idle' ? (
            <>
              <svg className="w-20 h-20 mx-auto mb-6 text-[#86868b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-2xl font-semibold mb-2 text-[#1d1d1f]">
                {isDragActive ? 'Drop to upload' : 'Drag and drop your resume'}
              </p>
              <p className="text-[#86868b] mb-6">or click to browse files</p>
              <div className="inline-block px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm">
                Choose File
              </div>
            </>
          ) : (
            <div>
              <div className="flex justify-center mb-6">
                <div className="animate-spin rounded-full h-16 w-16 border-2 border-[#0071e3]/20 border-t-[#0071e3]"></div>
              </div>
              <p className="text-xl font-medium text-[#1d1d1f]">{getStepMessage()}</p>
            </div>
          )}
        </div>

        {/* File Name */}
        {fileName && step !== 'idle' && (
          <div className="mt-6 text-center">
            <div className="inline-block bg-white/80 backdrop-blur-xl px-6 py-3 rounded-2xl shadow-sm border border-black/5">
              <p className="text-[#6e6e73]">
                Processing <span className="font-semibold text-[#1d1d1f]">{fileName}</span>
              </p>
            </div>
          </div>
        )}

        {/* Progress Steps */}
        {step !== 'idle' && (
          <div className="mt-12 bg-white/80 backdrop-blur-xl rounded-3xl p-10 shadow-sm border border-black/5">
            <div className="flex justify-between items-center">
              {(['uploading', 'parsing', 'matching'] as const).map((s, idx) => {
                const isActive = step === s;
                const isComplete = idx < ['uploading', 'parsing', 'matching', 'complete'].indexOf(step);

                return (
                  <div key={s} className="flex-1 flex flex-col items-center relative">
                    {idx > 0 && (
                      <div className={`absolute top-6 right-1/2 w-full h-0.5 -z-10 ${
                        isComplete ? 'bg-[#34c759]' : 'bg-[#e5e5e7]'
                      }`}></div>
                    )}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                        isActive
                          ? 'bg-[#0071e3] text-white shadow-sm'
                          : isComplete
                          ? 'bg-[#34c759] text-white'
                          : 'bg-[#e5e5e7] text-[#86868b]'
                      }`}
                    >
                      {isComplete ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : isActive ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <p className={`text-xs mt-3 capitalize font-medium ${
                      isActive ? 'text-[#0071e3]' : isComplete ? 'text-[#34c759]' : 'text-[#86868b]'
                    }`}>
                      {s}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-8 bg-white/80 backdrop-blur-xl border border-black/5 rounded-3xl p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <svg className="w-10 h-10 text-[#ff3b30] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-[#1d1d1f] mb-1">Error</h3>
                <p className="text-[#6e6e73] mb-4">{error}</p>
                <button
                  onClick={() => {
                    setError(null);
                    setStep('idle');
                  }}
                  className="px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
