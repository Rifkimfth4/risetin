import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Save, Loader2, Sparkles, AlertCircle, CheckCircle, Copy, FileDown } from 'lucide-react';
import ChapterManager from '../components/ChapterManager';
import DocumentUploader from '../components/DocumentUploader';

export default function ProjectWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [researchType, setResearchType] = useState('SKRIPSI');
  const [preferredChapters, setPreferredChapters] = useState(5);

  // AI Co-Writer state
  const [writingText, setWritingText] = useState('');
  const [lecturerFeedback, setLecturerFeedback] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  useEffect(() => { fetchProject(); }, [id]);

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      const data = res.data.data;
      setProject(data);
      setTitle(data.title || '');
      setDescription(data.description || '');
      setResearchType(data.researchType || 'SKRIPSI');
      setPreferredChapters(data.preferredChapters || 5);
    } catch (error) {
      console.error(error);
      alert('Project tidak ditemukan');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/projects/${id}`, {
        title,
        description,
        researchType,
        preferredChapters,
      });
      alert('Project berhasil disimpan!');
    } catch (error) {
      alert('Gagal menyimpan project');
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!writingText.trim()) {
      alert('Masukkan draf tulisan terlebih dahulu!');
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const res = await api.post(`/projects/${id}/analyze`, {
        text: writingText,
        lecturerFeedback: lecturerFeedback
      });
      setAnalysisResult(res.data.data);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Gagal menganalisis tulisan');
    } finally {
      setAnalyzing(false);
    }
  };

  // Fungsi untuk menerima teks dari DocumentUploader
  const handleTextFromDocument = (text: string) => {
    setWritingText(text);
    // Scroll otomatis ke bagian AI Co-Writer
    document.getElementById('ai-cowriter')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fungsi Export Word
  const handleExport = async () => {
    try {
      const res = await api.get(`/projects/${id}/export`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/[^a-z0-9]/gi, '_')}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Gagal mengexport dokumen. Pastikan ada minimal 1 bab yang sudah dibuat.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Teks berhasil disalin!');
  };

  if (!id) {
    navigate('/dashboard');
    return null;
  }

  if (loading) return <div className="p-10 text-center">Memuat...</div>;
  if (!project) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate('/dashboard')} className="mr-4 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Workspace Project</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
            {project.status}
          </span>
          <button
            onClick={handleExport}
            className="flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium transition"
          >
            <FileDown className="h-4 w-4 mr-1" />
            Export Word
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Form Project */}
        <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Penelitian *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Jelaskan secara singkat tentang penelitianmu..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Karya Tulis</label>
              <select
                value={researchType}
                onChange={(e) => setResearchType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="SKRIPSI">Skripsi</option>
                <option value="TESIS">Tesis</option>
                <option value="DISERTASI">Disertasi</option>
                <option value="JURNAL">Jurnal</option>
                <option value="MAKALAH">Makalah</option>
                <option value="LAPORAN">Laporan</option>
                <option value="PROPOSAL">Proposal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Bab (3-7)</label>
              <input
                type="number"
                min={3}
                max={7}
                value={preferredChapters}
                onChange={(e) => setPreferredChapters(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>

        {/* Chapter Manager Section */}
        <ChapterManager
          projectId={id}
          preferredChapters={preferredChapters}
        />

        {/* Document Uploader Section (BARU) */}
        <DocumentUploader
          projectId={id}
          onTextExtracted={handleTextFromDocument}
        />

        {/* AI Co-Writer Section */}
        <div id="ai-cowriter" className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center mb-4">
            <Sparkles className="h-5 w-5 text-purple-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">AI Co-Writer & Revisi</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Tempel draf tulisanmu atau upload dokumen. AI akan langsung menulis ulang agar lebih akademis dan sesuai revisi.
          </p>

          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Draf Tulisan Kamu *</label>
              <textarea
                rows={6}
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
                placeholder="Contoh: penelitian ini bertujuan untuk menganalisis..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Komentar Dosen (Opsional, untuk panduan revisi)
              </label>
              <textarea
                rows={2}
                value={lecturerFeedback}
                onChange={(e) => setLecturerFeedback(e.target.value)}
                placeholder="Contoh: Bagian latar belakang kurang data pendukung dan bahasanya terlalu santai."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50"
          >
            {analyzing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            {analyzing ? 'Sedang Memperbaiki...' : 'Bantu Perbaiki Draf Ini'}
          </button>

          {/* Hasil Revisi */}
          {analysisResult && (
            <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 relative group">
                <button
                  onClick={() => copyToClipboard(analysisResult.revisedText)}
                  className="absolute top-3 right-3 p-1.5 text-gray-500 hover:text-green-700 hover:bg-green-100 rounded-md transition opacity-0 group-hover:opacity-100"
                  title="Salin teks"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <h3 className="text-sm font-semibold text-green-800 mb-2 flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Hasil Revisi (Siap Copy-Paste)
                </h3>
                <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {analysisResult.revisedText}
                </p>
              </div>

              {analysisResult.explanation && analysisResult.explanation.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Penjelasan Perubahan
                  </h3>
                  <ul className="space-y-2">
                    {analysisResult.explanation.map((item: string, idx: number) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start">
                        <span className="text-blue-500 mr-2 mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}