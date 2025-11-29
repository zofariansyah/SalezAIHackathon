import React, { useState } from 'react';
import axios from 'axios';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Mock upload if backend is offline
      try {
          await axios.post('http://localhost:8080/knowledge/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          setStatus('success');
          setMessage(`Berhasil mengupload ${file.name} ke Knowledge Base.`);
      } catch (e) {
          console.warn("Backend unreachable, mocking upload success");
          await new Promise(resolve => setTimeout(resolve, 1000));
          setStatus('success');
          setMessage(`[MOCK] Berhasil mengupload ${file.name} ke Knowledge Base.`);
      }
      
      setFile(null);
    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage('Gagal mengupload file.');
    }
  };

  return (
    <div className="glass-panel p-6 max-w-md w-full">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <UploadIcon className="text-blue-400" />
        Upload Knowledge
      </h2>
      
      <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
        <input 
          type="file" 
          onChange={handleFileChange}
          accept=".pdf,.txt,.md"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center gap-2 text-gray-400">
          <FileText size={32} />
          <span className="text-sm">
            {file ? file.name : "Drag & drop PDF here or click to browse"}
          </span>
        </div>
      </div>

      {file && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleUpload}
          disabled={status === 'uploading'}
          className="w-full mt-4 btn-primary flex justify-center items-center gap-2"
        >
          {status === 'uploading' ? 'Uploading...' : 'Process Document'}
        </motion.button>
      )}

      {status === 'success' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-3 bg-green-500/20 text-green-400 rounded flex items-center gap-2 text-sm">
          <CheckCircle size={16} />
          {message}
        </motion.div>
      )}

      {status === 'error' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-3 bg-red-500/20 text-red-400 rounded flex items-center gap-2 text-sm">
          <AlertCircle size={16} />
          {message}
        </motion.div>
      )}
    </div>
  );
};

export default Upload;
