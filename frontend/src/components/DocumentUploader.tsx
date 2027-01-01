import { useRef, useState } from 'react';
import api from '../services/api';
import { Upload, FileText, Loader2, Trash2, Sparkles } from 'lucide-react';

interface Document {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX';
  fileSize: number;
  extractedText: string;
  wordCount: number;
  status: string;
  createdAt: string;
}

interface DocumentUploaderProps {
  projectId: string;
  onTextExtracted: (text: string) => void;
}

export default function DocumentUploader({ projectId, onTextExtracted }: DocumentUploaderProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/documents`);
      setDocuments(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  fetchDocuments();

  const handleUpload = async (file: File) => {
    setError('');
    const validTypes = ['application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setError('Format tidak didukung. Gunakan PDF atau DOCX.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File terlalu besar. Maksimal 10 MB.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post(`/projects/${projectId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocuments((prev) => [res.data.data, ...prev]);
      onTextExtracted(res.data.data.extractedText);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengupload dokumen');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleUpload(e.dataTransfer.files[0]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus dokumen ini?')) return;
    try {
      await api.delete(`/projects/${projectId}/documents/${id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert('Gagal menghapus dokumen');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center mb-2">
        <Upload className="h-5 w-5 text-blue-600 mr-2" />
        <h2 className="text-lg font-semibold text-gray-900">Upload Dokumen</h2>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Upload file PDF atau DOCX skripsimu. AI akan membaca isinya dan merevisi sesuai komentar dosen.
      </p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        />
        {uploading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm text-gray-600">Sedang membaca dokumen...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <FileText className="h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-600 font-medium">
              Klik atau seret file ke sini
            </p>
            <p className="text-xs text-gray-400 mt-1">PDF atau DOCX, maksimal 10 MB</p>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}

      {documents.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="text-sm font-semibold text-gray-700">Dokumen Terupload</h3>
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {doc.fileType} - {(doc.fileSize / 1024).toFixed(0)} KB - {doc.wordCount.toLocaleString()} kata
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => onTextExtracted(doc.extractedText)}
                  className="flex items-center text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                  title="Kirim ke AI Co-Writer"
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  Revisi
                </button>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="p-1 text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}