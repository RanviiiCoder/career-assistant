import { useState } from 'react';
import { Uploader } from './components/Uploader';
import { ChatBox } from './components/ChatBox';
import { JobListings } from './components/JobListings';

function App() {
  const [jobDescription, setJobDescription] = useState('');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 py-4 px-6 shadow-sm z-10">
        <div className="max-w-[96rem] mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              IntelliRAG Career Assistant
            </h1>
          </div>
          <div className="text-sm text-gray-500 font-medium">
            AI-Powered Career Matching
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[96rem] w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div className="lg:col-span-3 h-[calc(100vh-8rem)]">
          <Uploader jobDescription={jobDescription} onJobDescriptionChange={setJobDescription} />
        </div>
        <div className="lg:col-span-4 h-[calc(100vh-8rem)]">
          <JobListings onSelectJob={setJobDescription} />
        </div>
        <div className="lg:col-span-5 h-[calc(100vh-8rem)]">
          <ChatBox jobDescription={jobDescription} />
        </div>
      </main>
    </div>
  );
}

export default App;
