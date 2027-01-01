import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Plus, LogOut, FileText, Trash2 } from 'lucide-react';
import DashboardStats from '../components/DashboardStats';

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [researchType, setResearchType] = useState('SKRIPSI');
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      // Header X-Client-Type: web agar backend mengirim data detail (termasuk progress jika ada)
      const res = await api.get('/projects', {
        headers: { 'X-Client-Type': 'web' }
      });
      setProjects(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setIsCreating(true);
    try {
      await api.post('/projects', { title: title.trim(), researchType });
      setShowModal(false);
      setTitle('');
      setCreateError('');
      fetchProjects();
    } catch (error: any) {
      const message = error.response?.data?.message;
      setCreateError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Gagal membuat project. Periksa koneksi ke server.',
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Mencegah navigasi saat klik delete
    if (!confirm('Yakin ingin menghapus project ini?')) return;
    try {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    } catch (error) {
      alert('Gagal menghapus project');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Hitung statistik sederhana untuk demo (bisa diganti data real dari backend nanti)
  const totalWords = projects.reduce((sum, p) => sum + (p.wordCount || 0), 0);
  const totalChapters = projects.reduce((sum, p) => sum + (p.chaptersCount || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-bold text-blue-600 flex items-center">
          <FileText className="h-6 w-6 mr-2" /> Risetin
        </h1>
        <button onClick={handleLogout} className="flex items-center text-sm text-gray-600 hover:text-red-600 transition">
          <LogOut className="h-4 w-4 mr-2" /> Keluar
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {/* KARTU STATISTIK BARU */}
        <DashboardStats
          totalProjects={projects.length}
          totalWords={totalWords}
          completedChapters={totalChapters}
        />

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Project Penelitian</h2>
            <p className="text-sm text-gray-500">Kelola ide, bab, dan draft skripsimu.</p>
          </div>
          <button
            onClick={() => {
              setCreateError('');
              setShowModal(true);
            }}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition shadow-sm"
          >
            <Plus className="h-4 w-4 mr-2" /> Project Baru
          </button>
        </div>

        {/* GRID PROJECT DENGAN PROGRESS BAR */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/project/${p.id}`)}
              className="bg-white p-5 rounded-xl border border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all duration-300 cursor-pointer relative group flex flex-col justify-between h-full"
            >
              {/* Tombol Delete - muncul saat hover */}
              <button
                onClick={(e) => handleDelete(p.id, e)}
                className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition z-10"
                title="Hapus project"
              >
                <Trash2 className="h-4 w-4" />
              </button>

              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-md">
                    {p.researchType || 'UMUM'}
                  </span>
                  <span className="text-xs text-gray-400">
                    {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString('id-ID') : 'Baru'}
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 pr-6 text-base">{p.title}</h3>
                <p className="text-sm text-gray-500 mb-5 line-clamp-3 leading-relaxed">{p.description || 'Belum ada deskripsi.'}</p>

                {/* PROGRESS BAR */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-600 mb-1.5">
                    <span className="font-medium">Progress Penulisan</span>
                    <span className="font-bold text-blue-600">{p.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${p.progress || 0}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span className="flex items-center"><FileText className="h-3 w-3 mr-1" /> {p.wordCount || 0} kata</span>
                    <span>{p.chaptersCount || 0} bab</span>
                  </div>
                </div>
              </div>

              <button className="w-full mt-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-medium transition flex items-center justify-center group-hover:bg-blue-600">
                Buka Workspace
              </button>
            </div>
          ))}

          {projects.length === 0 && (
            <div className="col-span-full text-center py-16 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
              <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">Belum ada project penelitian.</p>
              <p className="text-sm text-gray-400 mt-1">Klik "Project Baru" untuk memulai skripsimu.</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal Buat Project */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold mb-4 text-gray-900">Buat Project Baru</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              {createError && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {createError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Penelitian</label>
                <input
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (createError) setCreateError('');
                  }}
                  placeholder="Contoh: Pengaruh AI terhadap..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Karya Tulis</label>
                <select
                  value={researchType}
                  onChange={(e) => setResearchType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  <option value="SKRIPSI">Skripsi</option>
                  <option value="TESIS">Tesis</option>
                  <option value="DISERTASI">Disertasi</option>
                  <option value="JURNAL">Jurnal</option>
                  <option value="MAKALAH">Makalah</option>
                  <option value="LAPORAN">Laporan</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setCreateError('');
                  }}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !title.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCreating ? 'Membuat...' : 'Buat Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}