import { FileText, CheckCircle, Clock, TrendingUp } from 'lucide-react';

interface DashboardStatsProps {
  totalProjects: number;
  totalWords: number;
  completedChapters: number;
}

export default function DashboardStats({ totalProjects, totalWords, completedChapters }: DashboardStatsProps) {
  const stats = [
    {
      label: 'Total Project',
      value: totalProjects,
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Total Kata',
      value: totalWords.toLocaleString(),
      icon: <TrendingUp className="h-5 w-5 text-green-600" />,
      bg: 'bg-green-50',
    },
    {
      label: 'Bab Selesai',
      value: completedChapters,
      icon: <CheckCircle className="h-5 w-5 text-purple-600" />,
      bg: 'bg-purple-50',
    },
    {
      label: 'Dalam Proses',
      value: Math.max(0, totalProjects - completedChapters), // ✅ Tidak akan pernah negatif
      icon: <Clock className="h-5 w-5 text-orange-600" />,
      bg: 'bg-orange-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, idx) => (
        <div key={idx} className="bg-white rounded-xl shadow-sm border p-5 flex items-center space-x-4">
          <div className={`p-3 rounded-lg ${stat.bg}`}>
            {stat.icon}
          </div>
          <div>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}