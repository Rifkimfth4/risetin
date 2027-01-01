import { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Trash2, FileText, History, RotateCcw } from 'lucide-react';

interface Chapter {
  id: string;
  number: number;
  title: string;
  content: string;
  status: 'DRAFT' | 'REVIEW' | 'FINAL';
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ChapterManagerProps {
  projectId: string;
  preferredChapters: number;
}

export default function ChapterManager({ projectId, preferredChapters }: ChapterManagerProps) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNumber, setNewNumber] = useState(1);
  
  // State untuk Riwayat Revisi
  const [showHistory, setShowHistory] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => { fetchChapters(); }, [projectId]);

  const fetchChapters = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/chapters`);
      setChapters(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${projectId}/chapters`, {
        number: newNumber,
        title: newTitle,
        content: '',
      });
      setShowForm(false);
      setNewTitle('');
      fetchChapters();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Gagal membuat bab');
    }
  };

  const handleUpdateContent = async (id: string, content: string) => {
    try {
      await api.put(`/projects/${projectId}/chapters/${id}`, { content });
      fetchChapters();
    } catch (error) {
      alert('Gagal menyimpan');
    }
  };

  const handleUpdateStatus = async (id: string, status: 'DRAFT' | 'REVIEW' | 'FINAL') => {
    try {
      await api.put(`/projects/${projectId}/chapters/${id}`, { status });
      fetchChapters();
    } catch (error) {
      alert('Gagal update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus bab ini?')) return;
    try {
      await api.delete(`/projects/${projectId}/chapters/${id}`);
      fetchChapters();
    } catch (error) {
      alert('Gagal menghapus');
    }
  };

  // Fungsi untuk fetch riwayat revisi
  const fetchRevisions = async (chapterId: string) => {
    setLoadingHistory(true);
    try {
      const res = await api.get(`/projects/${projectId}/chapters/${chapterId}/revisions`);
      setRevisions(res.data.data);
      setShowHistory(chapterId);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Fungsi untuk rollback ke versi lama
  const handleRollback = async (revisionId: string, chapterId: string) => {
    if (!confirm('Kembalikan ke versi ini? Konten saat ini akan disimpan sebagai riwayat baru.')) return;
    try {
      const revision = revisions.find(r => r.id === revisionId);
      await api.put(`/projects/${projectId}/chapters/${chapterId}`, { 
        content: revision.content,
        note: 'Rollback dari riwayat'
      });
      setShowHistory(null);
      fetchChapters();
    } catch (error) {
      alert('Gagal mengembalikan versi');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FINAL': return 'bg-green-100 text-green-700';
      case 'REVIEW': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const totalWords = chapters.reduce((sum, ch) => sum + ch.wordCount, 0);

  if (loading) return <div className="p-4 text-center text-gray-500">Memuat bab...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-blue-600" />
            Daftar Bab
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {chapters.length} / {preferredChapters} bab - Total {totalWords.toLocaleString()} kata
          </p>
        </div>
        {chapters.length < preferredChapters && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            <Plus className="h-4 w-4 mr-1" /> Tambah Bab
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-4 p-4 bg-gray-50 rounded-lg border space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nomor Bab</label>
              <input
                type="number"
                min={1}
                max={preferredChapters}
                value={newNumber}
                onChange={(e) => setNewNumber(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Judul Bab</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Pendahuluan"
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded">
              Batal
            </button>
            <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
              Buat
            </button>
          </div>
        </form>
      )}

      {chapters.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
          <FileText className="h-8 w-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">Belum ada bab. Klik "Tambah Bab" untuk mulai.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {chapters.map((chapter) => (
            <div key={chapter.id} className="border rounded-lg p-4 hover:shadow-sm transition">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2 flex-1">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                    Bab {chapter.number}
                  </span>
                  <h3 className="font-medium text-gray-900">{chapter.title}</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={chapter.status}
                    onChange={(e) => handleUpdateStatus(chapter.id, e.target.value as 'DRAFT' | 'REVIEW' | 'FINAL')}
                    className={`text-xs px-2 py-1 rounded border-0 ${getStatusColor(chapter.status)}`}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="REVIEW">Review</option>
                    <option value="FINAL">Final</option>
                  </select>
                  
                  {/* Tombol Riwayat */}
                  <button
                    onClick={() => fetchRevisions(chapter.id)}
                    className="p-1 text-gray-400 hover:text-blue-600"
                    title="Lihat riwayat revisi"
                  >
                    <History className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(chapter.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <textarea
                value={chapter.content}
                onChange={(e) => {
                  const updated = chapters.map(c => 
                    c.id === chapter.id ? { ...c, content: e.target.value } : c
                  );
                  setChapters(updated);
                }}
                onBlur={() => handleUpdateContent(chapter.id, chapter.content)}
                rows={6}
                placeholder="Mulai menulis bab ini..."
                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-y"
              />

              <div className="mt-2 text-xs text-gray-500 flex justify-between">
                <span>{chapter.wordCount} kata</span>
                <span>Terakhir diupdate: {new Date(chapter.updatedAt).toLocaleDateString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Riwayat Revisi */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold flex items-center">
                <History className="h-5 w-5 mr-2 text-blue-600" />
                Riwayat Revisi
              </h3>
              <button onClick={() => setShowHistory(null)} className="text-gray-500 hover:text-gray-700">
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingHistory ? (
                <div className="text-center py-8 text-gray-500">Memuat riwayat...</div>
              ) : revisions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">Belum ada riwayat revisi untuk bab ini.</div>
              ) : (
                revisions.map((rev) => (
                  <div key={rev.id} className="border rounded-lg p-3 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-medium text-gray-600">
                        {new Date(rev.savedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {rev.wordCount} kata
                      </span>
                    </div>
                    {rev.note && (
                      <p className="text-xs text-gray-500 mb-2 italic">Catatan: {rev.note}</p>
                    )}
                    <div className="text-sm text-gray-700 bg-white p-3 rounded border max-h-32 overflow-y-auto whitespace-pre-wrap mb-3">
                      {rev.content.substring(0, 200)}{rev.content.length > 200 ? '...' : ''}
                    </div>
                    <button
                      onClick={() => handleRollback(rev.id, showHistory)}
                      className="flex items-center text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Kembalikan ke versi ini
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}