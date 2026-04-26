import React, { useState, useEffect } from 'react';
import { Briefcase, MapPin, Building, ArrowRight, Loader2 } from 'lucide-react';
import { fetchJobs } from '../api';

interface Job {
  id: number;
  name: string;
  locations: { name: string }[];
  company: { name: string };
  contents: string;
}

interface JobListingsProps {
  onSelectJob: (description: string) => void;
}

const CATEGORIES = [
  'All',
  'Software Engineering',
  'Data Science',
  'IT',
  'Sales',
  'Marketing',
  'HR',
  'Finance'
];

export const JobListings: React.FC<JobListingsProps> = ({ onSelectJob }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const data = await fetchJobs(category === 'All' ? '' : category, page);
      setJobs(data.results || []);
      setTotalPages(Math.min(data.page_count, 100)); // The Muse API caps reasonable paging
    } catch (err) {
      console.error('Failed to load jobs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [category, page]);

  const extractTextFromHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col space-y-4">
        <div className="flex items-center">
          <Briefcase className="w-6 h-6 text-indigo-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">Real-Time Jobs</h2>
        </div>
        <div className="flex overflow-x-auto space-x-2 pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setPage(1); }}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                category === cat 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Loader2 className="w-8 h-8 animate-spin mb-2 text-indigo-600" />
            <p>Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">No jobs found.</div>
        ) : (
          jobs.map(job => (
            <div key={job.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="font-semibold text-gray-800 mb-1">{job.name}</h3>
              <div className="flex flex-wrap items-center text-sm text-gray-500 mb-3 space-x-4">
                <span className="flex items-center">
                  <Building className="w-4 h-4 mr-1" />
                  {job.company.name}
                </span>
                {job.locations.length > 0 && (
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {job.locations[0].name}
                  </span>
                )}
              </div>
              <button
                onClick={() => onSelectJob(extractTextFromHtml(job.contents))}
                className="w-full flex items-center justify-center space-x-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <span>Use as Target Job</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-white border-t border-gray-100 flex items-center justify-between">
        <button 
          disabled={page === 1 || loading}
          onClick={() => setPage(p => p - 1)}
          className="px-3 py-1 text-sm text-gray-600 disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-sm text-gray-500">Page {page}</span>
        <button 
          disabled={page >= totalPages || loading}
          onClick={() => setPage(p => p + 1)}
          className="px-3 py-1 text-sm text-indigo-600 font-medium disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};
