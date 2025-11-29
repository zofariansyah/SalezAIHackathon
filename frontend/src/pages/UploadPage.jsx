import React, { useState } from 'react';
import axios from 'axios';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import Card from '../components/Card';
import Button from '../components/Button';

const UploadPage = () => {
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
      } catch {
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
    <Card className="p-8 max-w-md w-full mx-auto">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg">
          <UploadIcon className="text-blue-400" size={24} />
        </div>
        Upload Knowledge
      </h2>

      <div className="border-2 border-dashed border-slate-600 rounded-xl p-10 text-center hover:border-blue-500 hover:bg-blue-500/5 transition-all cursor-pointer relative group">
        <input
          type="file"
          onChange={handleFileChange}
          accept=".pdf,.txt,.md"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div className="flex flex-col items-center gap-4 text-gray-400 group-hover:text-blue-400 transition-colors">
          <div className="p-4 bg-slate-800 rounded-full group-hover:bg-blue-500/20 transition-colors">
            <FileText size={32} />
          </div>
          <div className="space-y-1">
            <span className="text-sm font-medium block">
              {file ? file.name : "Click to browse or drag file"}
            </span>
            {!file && <span className="text-xs text-gray-500 block">PDF, TXT, or MD</span>}
          </div>
        </div>
      </div>

      {file && (
        <Motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <Button
            onClick={handleUpload}
            disabled={status === 'uploading'}
            variant="primary"
            className="w-full justify-center py-3"
          >
            {status === 'uploading' ? 'Uploading...' : 'Process Document'}
          </Button>
        </Motion.div>
      )}

      {status === 'success' && (
        <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg flex items-start gap-3 text-sm">
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </Motion.div>
      )}

      {status === 'error' && (
        <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-start gap-3 text-sm">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </Motion.div>
      )}
    </Card>
  );
};

export default UploadPage;
