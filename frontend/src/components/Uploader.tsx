import React, { useState } from 'react';
import { Upload, FileText, CheckCircle } from 'lucide-react';
import { uploadResume } from '../api';

interface UploaderProps {
  onJobDescriptionChange: (jd: string) => void;
  jobDescription: string;
}

export const Uploader: React.FC<UploaderProps> = ({ onJobDescriptionChange, jobDescription }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('Please upload a PDF file.');
        return;
      }
      setFile(selectedFile);
      setError('');
      setUploading(true);
      setUploaded(false);
      
      try {
        await uploadResume(selectedFile);
        setUploaded(true);
      } catch (err: any) {
        if (err.response && err.response.data && err.response.data.detail) {
          setError(`Error: ${err.response.data.detail}`);
        } else {
          setError('Failed to upload resume. Ensure backend is running.');
        }
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col space-y-6 h-full">
      <div>
        <h2 className="text-xl font-semibold mb-2 flex items-center text-gray-800">
          <Upload className="w-5 h-5 mr-2 text-blue-600" />
          1. Upload Resume
        </h2>
        <p className="text-sm text-gray-500 mb-4">PDF format only. This will be used as context.</p>
        
        <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors duration-200">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {uploaded ? (
              <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
            ) : (
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
            )}
            <p className="text-sm text-gray-500">
              {uploading ? 'Uploading...' : uploaded ? 'Uploaded Successfully' : 'Click or drag to upload PDF'}
            </p>
          </div>
          <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
        </label>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      <div className="flex-1 flex flex-col">
        <h2 className="text-xl font-semibold mb-2 flex items-center text-gray-800">
          <FileText className="w-5 h-5 mr-2 text-blue-600" />
          2. Target Job Description
        </h2>
        <p className="text-sm text-gray-500 mb-4">Paste the JD you are aiming for.</p>
        <textarea
          className="w-full flex-1 min-h-[200px] p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200 text-gray-700"
          placeholder="Paste job description here..."
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
        />
      </div>
    </div>
  );
};
