import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center">
      <div className="max-w-md mx-auto px-4 text-center">
        <h1 className="text-8xl font-semibold text-[#1d1d1f] mb-4">404</h1>
        <p className="text-2xl text-[#6e6e73] mb-8">Page not found</p>
        <Link
          to="/"
          className="inline-block px-8 py-3 bg-[#0071e3] text-white font-medium rounded-full hover:bg-[#0077ed] active:bg-[#006edb] transition-all shadow-sm"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
