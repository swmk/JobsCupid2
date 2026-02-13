import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { getSuggestions, matchJobs } from '../services/api';
import type { MatchResult, Suggestion } from '@jobscupid/shared';

export default function ResultsPage() {
  const { resumeId } = useParams<{ resumeId: string }>();
  const location = useLocation();
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState({
    industry: '',
    level: '',
    source: '',
  });

  useEffect(() => {
    const loadData = async () => {
      if (!resumeId) return;

      try {
        setLoading(true);

        // Try to get matches from:
        // 1. Navigation state (from upload or back navigation)
        // 2. SessionStorage cache
        // 3. Fetch from API (last resort)

        const navigationMatches = location.state?.matches as MatchResult[] | undefined;
        const cacheKey = `matches_${resumeId}`;
        const cachedMatches = sessionStorage.getItem(cacheKey);

        if (navigationMatches && navigationMatches.length > 0) {
          setMatches(navigationMatches);
          // Cache for future use
          sessionStorage.setItem(cacheKey, JSON.stringify(navigationMatches));
        } else if (cachedMatches) {
          // Use cached matches (avoids re-matching on back navigation)
          setMatches(JSON.parse(cachedMatches));
        } else {
          // No cache, fetch from API
          const matchData = await matchJobs(resumeId);
          setMatches(matchData.matches);
          // Cache the results
          sessionStorage.setItem(cacheKey, JSON.stringify(matchData.matches));
        }

        // Fetch suggestions (also cache these)
        const suggestionsCacheKey = `suggestions_${resumeId}`;
        const cachedSuggestions = sessionStorage.getItem(suggestionsCacheKey);

        if (cachedSuggestions) {
          setSuggestions(JSON.parse(cachedSuggestions));
        } else {
          const suggestionsData = await getSuggestions(resumeId);
          setSuggestions(suggestionsData.suggestions);
          sessionStorage.setItem(suggestionsCacheKey, JSON.stringify(suggestionsData.suggestions));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [resumeId]); // Only depend on resumeId, not location.state

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'bg-[#34c759]';
    if (score >= 50) return 'bg-[#ff9500]';
    return 'bg-[#ff3b30]';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 75) return 'bg-[#34c759]/10 text-[#34c759] border-[#34c759]/20';
    if (score >= 50) return 'bg-[#ff9500]/10 text-[#ff9500] border-[#ff9500]/20';
    return 'bg-[#ff3b30]/10 text-[#ff3b30] border-[#ff3b30]/20';
  };

  const filteredMatches = matches.filter((match) => {
    if (filter.industry && match.job.industry !== filter.industry) return false;
    if (filter.level && match.job.level !== filter.level) return false;
    if (filter.source && (match.job as any).source !== filter.source) return false;
    return true;
  });

  const industries = [...new Set(matches.map((m) => m.job.industry))];
  const levels = [...new Set(matches.map((m) => m.job.level))];
  const sources = [...new Set(matches.map((m) => (m.job as any).source || 'Database'))];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#f5f5f7]">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-2 border-[#0071e3]/20 border-t-[#0071e3] mx-auto mb-6"></div>
          </div>
          <p className="text-base text-[#1d1d1f] font-medium">Finding your perfect matches</p>
          <p className="text-sm text-[#86868b] mt-1">Analyzing skills and requirements</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 bg-[#f5f5f7] min-h-screen">
        <div className="bg-white/80 backdrop-blur-xl border border-black/5 rounded-3xl p-10 shadow-sm">
          <div className="flex items-start gap-4">
            <svg className="w-10 h-10 text-[#ff3b30]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h2 className="text-2xl font-semibold text-[#1d1d1f] mb-2">Something went wrong</h2>
              <p className="text-[#6e6e73] mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-6xl font-semibold text-[#1d1d1f] mb-4 tracking-tight">
            Your Matches
          </h1>
          <p className="text-xl text-[#6e6e73]">
            <span className="font-semibold text-[#1d1d1f]">{matches.length}</span> opportunities tailored to your profile
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-sm border border-black/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#0071e3]/10 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#0071e3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-[#86868b] font-medium uppercase tracking-wide">Total Matches</p>
                <p className="text-3xl font-semibold text-[#1d1d1f]">{matches.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-sm border border-black/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#34c759]/10 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#34c759]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-[#86868b] font-medium uppercase tracking-wide">Top Score</p>
                <p className="text-3xl font-semibold text-[#1d1d1f]">
                  {matches.length > 0 ? Math.round(Math.max(...matches.map(m => m.overallScore))) : 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-sm border border-black/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#ff9500]/10 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#ff9500]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-[#86868b] font-medium uppercase tracking-wide">Industries</p>
                <p className="text-3xl font-semibold text-[#1d1d1f]">{industries.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm p-8 mb-8 border border-black/5">
          <h2 className="text-lg font-semibold text-[#1d1d1f] mb-6">Filter Results</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#86868b] mb-2 uppercase tracking-wide">Industry</label>
              <select
                value={filter.industry}
                onChange={(e) => setFilter({ ...filter, industry: e.target.value })}
                className="w-full px-4 py-2.5 border border-black/10 rounded-xl bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all text-[#1d1d1f] font-medium"
              >
                <option value="">All Industries</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#86868b] mb-2 uppercase tracking-wide">Level</label>
              <select
                value={filter.level}
                onChange={(e) => setFilter({ ...filter, level: e.target.value })}
                className="w-full px-4 py-2.5 border border-black/10 rounded-xl bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all text-[#1d1d1f] font-medium"
              >
                <option value="">All Levels</option>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#86868b] mb-2 uppercase tracking-wide">Source</label>
              <select
                value={filter.source}
                onChange={(e) => setFilter({ ...filter, source: e.target.value })}
                className="w-full px-4 py-2.5 border border-black/10 rounded-xl bg-white focus:border-[#0071e3] focus:ring-2 focus:ring-[#0071e3]/20 transition-all text-[#1d1d1f] font-medium"
              >
                <option value="">All Sources</option>
                {sources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Job Matches */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {filteredMatches.map((match) => {
            const jobSource = (match.job as any).source || 'Database';
            const sourceUrl = (match.job as any).sourceUrl;
            return (
              <Link
                key={match.jobId}
                to={`/match/${resumeId}/${match.jobId}`}
                state={{ match, allMatches: matches }}
                className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-black/5 hover:border-black/10"
              >
                <div className="p-8">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">
                        {match.job.title}
                      </h3>
                      <p className="text-[#6e6e73] font-medium mb-1">{match.job.company}</p>
                      <p className="text-sm text-[#86868b] flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        {match.job.location}
                      </p>
                    </div>
                    <div className={`px-4 py-3 rounded-2xl border ${getScoreBadgeColor(match.overallScore)} min-w-[80px]`}>
                      <div className="text-2xl font-semibold text-center mb-2">{Math.round(match.overallScore)}%</div>
                      <div className={`h-1 w-full ${getScoreColor(match.overallScore)} rounded-full`}></div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="px-3 py-1 bg-[#f5f5f7] text-[#1d1d1f] text-sm font-medium rounded-full border border-black/5">
                      {match.job.industry}
                    </span>
                    <span className="px-3 py-1 bg-[#f5f5f7] text-[#1d1d1f] text-sm font-medium rounded-full border border-black/5 capitalize">
                      {match.job.level}
                    </span>
                    <span className="px-3 py-1 bg-[#f5f5f7] text-[#1d1d1f] text-sm font-medium rounded-full border border-black/5">
                      {jobSource}
                    </span>
                  </div>

                  {/* Skills Match */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-[#34c759]/10 rounded-2xl p-4 border border-[#34c759]/20">
                      <p className="text-2xl font-semibold text-[#34c759] mb-1">{match.matchingSkills.length}</p>
                      <p className="text-xs text-[#34c759] font-medium uppercase tracking-wide">Matching</p>
                    </div>
                    <div className="bg-[#ff9500]/10 rounded-2xl p-4 border border-[#ff9500]/20">
                      <p className="text-2xl font-semibold text-[#ff9500] mb-1">{match.missingSkills.length}</p>
                      <p className="text-xs text-[#ff9500] font-medium uppercase tracking-wide">Missing</p>
                    </div>
                  </div>

                  {/* Explanation Preview */}
                  <p className="text-[#6e6e73] text-sm line-clamp-2 leading-relaxed mb-4">
                    {match.explanation}
                  </p>

                  {/* View Details */}
                  <div className="flex items-center text-[#0071e3] font-medium text-sm group-hover:text-[#0077ed]">
                    View Details
                    <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {filteredMatches.length === 0 && (
          <div className="text-center py-16 bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5">
            <svg className="w-16 h-16 text-[#86868b] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-lg text-[#1d1d1f] font-medium mb-2">No matches found</p>
            <p className="text-[#86868b] mb-6">Try adjusting your filters</p>
            <button
              onClick={() => setFilter({ industry: '', level: '', source: '' })}
              className="px-6 py-2.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm p-10 border border-black/5">
            <h2 className="text-3xl font-semibold text-[#1d1d1f] mb-8">Boost Your Profile</h2>
            <div className="space-y-4">
              {suggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className={`p-6 rounded-2xl border-l-4 ${
                    suggestion.priority === 'high'
                      ? 'border-[#ff3b30] bg-[#ff3b30]/5'
                      : suggestion.priority === 'medium'
                      ? 'border-[#ff9500] bg-[#ff9500]/5'
                      : 'border-[#0071e3] bg-[#0071e3]/5'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full uppercase ${
                          suggestion.priority === 'high'
                            ? 'bg-[#ff3b30]/10 text-[#ff3b30] border border-[#ff3b30]/20'
                            : suggestion.priority === 'medium'
                            ? 'bg-[#ff9500]/10 text-[#ff9500] border border-[#ff9500]/20'
                            : 'bg-[#0071e3]/10 text-[#0071e3] border border-[#0071e3]/20'
                        }`}>
                          {suggestion.priority}
                        </span>
                        <span className="text-xs text-[#86868b] font-medium uppercase tracking-wider">
                          {suggestion.category}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg mb-2 text-[#1d1d1f]">{suggestion.title}</h3>
                      <p className="text-[#6e6e73] mb-4 leading-relaxed">{suggestion.description}</p>
                      {suggestion.actionableSteps.length > 0 && (
                        <ul className="space-y-2">
                          {suggestion.actionableSteps.map((step, stepIdx) => (
                            <li key={stepIdx} className="text-sm text-[#6e6e73] flex items-start gap-2">
                              <svg className="w-4 h-4 text-[#0071e3] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              <span className="flex-1">{step}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
