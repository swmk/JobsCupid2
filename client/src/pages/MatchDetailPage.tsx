import { useParams, useLocation, Link } from 'react-router-dom';
import { useState } from 'react';
import { reviseResume } from '../services/api';
import type { MatchResult } from '@jobscupid/shared';

export default function MatchDetailPage() {
  const { resumeId } = useParams<{ resumeId: string }>();
  const location = useLocation();
  const match = location.state?.match as MatchResult | undefined;
  const allMatches = location.state?.allMatches as MatchResult[] | undefined;

  const [isRevising, setIsRevising] = useState(false);
  const [revisedResume, setRevisedResume] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  if (!match) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-8 shadow-lg text-center">
            <span className="text-6xl mb-4 block">⚠️</span>
            <p className="text-xl text-yellow-800 font-semibold mb-4">Match details not found</p>
            <Link
              to={`/results/${resumeId}`}
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Back to Results
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'bg-[#34c759]';
    if (score >= 50) return 'bg-[#ff9500]';
    return 'bg-[#ff3b30]';
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 75) return 'text-[#34c759]';
    if (score >= 50) return 'text-[#ff9500]';
    return 'text-[#ff3b30]';
  };

  const jobSource = (match.job as any).source || 'Database';
  const sourceUrl = (match.job as any).sourceUrl;

  const handleReviseResume = async () => {
    if (!resumeId) return;

    try {
      setIsRevising(true);
      const result = await reviseResume(resumeId, match.jobId);
      setRevisedResume(result.revisedResume);
      setShowModal(true);
    } catch (error) {
      console.error('Failed to revise resume:', error);
      alert('Failed to generate revised resume. Please try again.');
    } finally {
      setIsRevising(false);
    }
  };

  const copyToClipboard = () => {
    if (revisedResume) {
      navigator.clipboard.writeText(revisedResume);
      alert('Revised resume copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Back Button */}
        <Link
          to={`/results/${resumeId}`}
          state={{ matches: allMatches }}
          className="inline-flex items-center gap-2 text-[#0071e3] hover:text-[#0077ed] mb-10 font-medium transition-colors group"
        >
          <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
          All Matches
        </Link>

        {/* Job Header Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-10 mb-6">
          <div className="flex justify-between items-start mb-8">
            <div className="flex-1">
              <h1 className="text-5xl font-semibold text-[#1d1d1f] mb-4 tracking-tight leading-tight">
                {match.job.title}
              </h1>
              <p className="text-2xl text-[#6e6e73] font-medium mb-3">{match.job.company}</p>
              <p className="text-[#86868b] flex items-center gap-2 text-base mb-3">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                {match.job.location}
              </p>
              {match.job.salary && (
                <p className="text-[#1d1d1f] font-medium bg-[#f5f5f7] inline-block px-4 py-2 rounded-full text-sm mt-2">
                  {match.job.salary}
                </p>
              )}
            </div>
            <div className="ml-8">
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5 text-center min-w-[160px]">
                <div className={`text-5xl font-semibold mb-3 ${getScoreTextColor(match.overallScore)}`}>
                  {Math.round(match.overallScore)}%
                </div>
                <div className="h-1 w-full bg-[#e5e5e7] rounded-full mb-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      match.overallScore >= 75 ? 'bg-[#34c759]' : match.overallScore >= 50 ? 'bg-[#ff9500]' : 'bg-[#ff3b30]'
                    }`}
                    style={{ width: `${match.overallScore}%` }}
                  ></div>
                </div>
                <p className="text-[#86868b] font-medium text-xs uppercase tracking-wider">Match Score</p>
              </div>
            </div>
          </div>

          {/* Job Source and Action Buttons */}
          <div className="bg-[#f5f5f7] rounded-2xl p-6 mb-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <span className="text-[#6e6e73] font-medium text-sm">Source:</span>
                <span className="px-4 py-1.5 font-medium rounded-full text-sm bg-white border border-black/5">
                  {jobSource === 'Database' ? 'Internal' : jobSource}
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleReviseResume}
                  disabled={isRevising}
                  className="px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {isRevising ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Tailoring Resume...</span>
                    </>
                  ) : (
                    <span>Tailor Resume for This Job</span>
                  )}
                </button>
                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-2.5 bg-[#1d1d1f] text-white font-medium rounded-full hover:bg-[#2d2d2f] active:bg-[#3d3d3f] transition-all flex items-center gap-2 shadow-sm"
                  >
                    <span>Apply Now</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            <span className="px-4 py-1.5 bg-white text-[#1d1d1f] font-medium rounded-full text-sm border border-black/5">
              {match.job.industry}
            </span>
            <span className="px-4 py-1.5 bg-white text-[#1d1d1f] font-medium rounded-full text-sm border border-black/5 capitalize">
              {match.job.level}
            </span>
          </div>

          <div className="border-t border-black/5 pt-8">
            <h2 className="font-semibold text-xl mb-5 text-[#1d1d1f]">
              Job Description
            </h2>
            <p className="text-[#6e6e73] leading-relaxed">{match.job.description}</p>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-10 mb-6">
          <h2 className="text-3xl font-semibold mb-8 text-[#1d1d1f]">
            Score Breakdown
          </h2>
          <div className="space-y-6">
            {Object.entries(match.categoryScores).map(([category, score]) => (
              <div key={category}>
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium capitalize text-[#1d1d1f]">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className={`font-semibold text-lg ${getScoreTextColor(score)}`}>
                    {Math.round(score)}%
                  </span>
                </div>
                <div className="w-full bg-[#e5e5e7] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      score >= 75 ? 'bg-[#34c759]' : score >= 50 ? 'bg-[#ff9500]' : 'bg-[#ff3b30]'
                    }`}
                    style={{ width: `${score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Comparison */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Matching Skills */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#1d1d1f]">
                Matching Skills
              </h2>
              <span className="bg-[#34c759]/10 text-[#34c759] px-3 py-1 rounded-full text-sm font-semibold">
                {match.matchingSkills.length}
              </span>
            </div>
            {match.matchingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {match.matchingSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-1.5 bg-[#34c759]/10 text-[#34c759] rounded-full font-medium text-sm border border-[#34c759]/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-[#86868b]">
                <p>No matching skills identified</p>
              </div>
            )}
          </div>

          {/* Missing Skills */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#1d1d1f]">
                Skill Gaps
              </h2>
              <span className="bg-[#ff3b30]/10 text-[#ff3b30] px-3 py-1 rounded-full text-sm font-semibold">
                {match.missingSkills.length}
              </span>
            </div>
            {match.missingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {match.missingSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-1.5 bg-[#ff3b30]/10 text-[#ff3b30] rounded-full font-medium text-sm border border-[#ff3b30]/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="font-medium text-[#34c759]">Perfect match! You have all required skills!</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Explanation */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-10">
          <h2 className="text-3xl font-semibold mb-6 text-[#1d1d1f]">
            AI Analysis
          </h2>
          <div className="bg-[#f5f5f7] rounded-2xl p-6">
            <p className="text-[#1d1d1f] leading-relaxed">{match.explanation}</p>
          </div>
        </div>

        {/* Revised Resume Modal */}
        {showModal && revisedResume && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
            <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-black/10" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="bg-white/80 backdrop-blur-xl border-b border-black/5 p-8 flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-semibold text-[#1d1d1f]">
                    Your Resume
                  </h2>
                  <p className="text-[#86868b] mt-1 font-medium">Tailored for {match.job.title} at {match.job.company}</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-[#86868b] hover:text-[#1d1d1f] hover:bg-black/5 rounded-full w-8 h-8 flex items-center justify-center transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto max-h-[calc(90vh-220px)] bg-[#f5f5f7]/50">
                <div className="mb-4 p-4 bg-[#0071e3]/10 border border-[#0071e3]/20 rounded-2xl">
                  <p className="text-sm text-[#1d1d1f]">
                    <span className="font-semibold">Note:</span> This is your actual resume, restructured and rephrased to highlight your relevant experience for this specific role. All facts (dates, companies, titles) remain accurate.
                  </p>
                </div>
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-[#1d1d1f] leading-relaxed bg-white rounded-2xl p-6 shadow-sm border border-black/5">
                    {revisedResume}
                  </pre>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-white/80 backdrop-blur-xl p-6 border-t border-black/5 flex gap-3 justify-end">
                <button
                  onClick={copyToClipboard}
                  className="px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all flex items-center gap-2 shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy</span>
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 bg-[#f5f5f7] text-[#1d1d1f] font-medium rounded-full hover:bg-[#e8e8ed] active:bg-[#d2d2d7] transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
