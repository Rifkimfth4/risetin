import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { LogOut, FileText, Sparkles, ChevronRight } from 'lucide-react';

export default function MobileDashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header Mobile */}
      <header className="bg-blue-600 text-white px-4 py-4 sticky top-0 z-10">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-bold flex items-center">
            <FileText className="h-5 w-5 mr-2" /> Risetin
          </h1>
          <button onClick={handleLogout} className="text-sm flex items-center">
            <LogOut className="h-4 w-4 mr-1" /> Keluar
          </button>
        </div>
      </header>

      {/* List Project Ringkas (Data dari BFF mobile) */}
      <main className="p-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-600 uppercase">
          Project Saya ({projects.length})
        </h2>

        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => navigate(`/project/${p.id}`)}
            className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between active:scale-98 transition"
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs text-blue-600 font-medium mb-1">
                {p.researchType || 'SKRIPSI'}
              </p>
              <h3 className="font-semibold text-gray-900 truncate">{p.title}</h3>
              <p className="text-xs text-gray-500 mt-1">
                {p.status} • {new Date(p.updatedAt).toLocaleDateString('id-ID')}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
          </div>
        ))}

        {projects.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-sm">Belum ada project.</p>
            <p className="text-xs mt-1">Buat dari website Risetin.</p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-blue-600">
          <FileText className="h-5 w-5" />
          <span className="text-xs mt-1">Project</span>
        </button>
        <button 
          onClick={() => navigate('/project/new')}
          className="flex flex-col items-center text-gray-400"
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-xs mt-1">AI Revisi</span>
        </button>
      </nav>
    </div>
  );
}