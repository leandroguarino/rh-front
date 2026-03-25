import { useQuery } from '@tanstack/react-query';
import { api } from '../../core/api';
import { Layout } from '../../core/Layout';
import { Card } from '../../core/Card';
import { Users, Briefcase, Calendar, TrendingUp } from 'lucide-react';

interface DashboardStats {
  totalEmployees: number;
  activeVacancies: number;
  upcomingInterviews: number;
  hireRate: number;
}

const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const Dashboard = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          Erro ao carregar dados do dashboard
        </div>
      </Layout>
    );
  }

  const statCards = [
    {
      title: 'Total de Funcionários',
      value: stats?.totalEmployees || 0,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'Vagas Ativas',
      value: stats?.activeVacancies || 0,
      icon: Briefcase,
      color: 'bg-green-500',
    },
    {
      title: 'Entrevistas Agendadas',
      value: stats?.upcomingInterviews || 0,
      icon: Calendar,
      color: 'bg-purple-500',
    },
    {
      title: 'Taxa de Contratação',
      value: `${stats?.hireRate || 0}%`,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Visão geral do sistema de RH</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Atividades Recentes
          </h2>
          <p className="text-gray-600">Nenhuma atividade recente</p>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Próximas Tarefas
          </h2>
          <p className="text-gray-600">Nenhuma tarefa pendente</p>
        </Card>
      </div>
    </Layout>
  );
};
