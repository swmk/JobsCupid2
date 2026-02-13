import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Hero Section */}
        <div className="text-center mb-24">
          <h1 className="text-7xl font-semibold text-[#1d1d1f] mb-6 tracking-tight leading-tight">
            Find Your Perfect
            <br />
            Job Match
          </h1>
          <p className="text-xl text-[#6e6e73] mb-10 max-w-2xl mx-auto leading-relaxed">
            Upload your resume and let AI analyze your skills and experience to match you with the best opportunities.
          </p>
          <Link
            to="/upload"
            className="inline-block px-8 py-3.5 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm text-lg"
          >
            Get Started
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-sm border border-black/5">
            <div className="w-14 h-14 bg-[#0071e3]/10 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-7 h-7 text-[#0071e3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">AI-Powered Matching</h3>
            <p className="text-[#6e6e73] leading-relaxed">
              Advanced AI analyzes your resume to understand your skills and experience, matching you with roles where you'll excel.
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-sm border border-black/5">
            <div className="w-14 h-14 bg-[#34c759]/10 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-7 h-7 text-[#34c759]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">Detailed Analysis</h3>
            <p className="text-[#6e6e73] leading-relaxed">
              Comprehensive match scores with breakdowns by skills, experience, and education. Know exactly where you stand.
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-sm border border-black/5">
            <div className="w-14 h-14 bg-[#ff9500]/10 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-7 h-7 text-[#ff9500]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#1d1d1f] mb-3">Actionable Insights</h3>
            <p className="text-[#6e6e73] leading-relaxed">
              Personalized suggestions to improve your profile, close skill gaps, and increase your chances of success.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-black/5 p-12">
          <h2 className="text-4xl font-semibold text-[#1d1d1f] text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0071e3] text-white rounded-2xl flex items-center justify-center text-xl font-semibold mx-auto mb-6 shadow-sm">
                1
              </div>
              <h3 className="text-lg font-semibold text-[#1d1d1f] mb-3">Upload Your Resume</h3>
              <p className="text-[#6e6e73] leading-relaxed">
                Upload your resume in PDF or DOCX format. AI will extract and analyze all relevant information.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0071e3] text-white rounded-2xl flex items-center justify-center text-xl font-semibold mx-auto mb-6 shadow-sm">
                2
              </div>
              <h3 className="text-lg font-semibold text-[#1d1d1f] mb-3">AI Processing</h3>
              <p className="text-[#6e6e73] leading-relaxed">
                AI parses your resume and matches it against available jobs with detailed scoring and analysis.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0071e3] text-white rounded-2xl flex items-center justify-center text-xl font-semibold mx-auto mb-6 shadow-sm">
                3
              </div>
              <h3 className="text-lg font-semibold text-[#1d1d1f] mb-3">Get Your Matches</h3>
              <p className="text-[#6e6e73] leading-relaxed">
                View ranked job matches with detailed explanations, skill gaps, and personalized improvement suggestions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
