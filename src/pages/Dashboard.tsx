import React, { useEffect, useState } from 'react';
import Card from '../components/Card';
import { BookOpen, Users, BarChart3, Activity } from 'lucide-react';
import QuestionsLineChart from '../components/charts/QuestionsLineChart';
import DifficultyBarChart from '../components/charts/DifficultyBarChart';
import TopicPieChart from '../components/charts/TopicPieChart';
import api from '../api';

interface OverviewStats {
  total_questions: number;
  total_users: number;
  avg_accuracy: number;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [topicData, setTopicData] = useState([]);
  const [difficultyData, setDifficultyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, topicsRes, difficultyRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/topics'),
          api.get('/analytics/difficulty'),
        ]);
        setStats(overviewRes.data);
        setTopicData(topicsRes.data.map((d: any) => ({ name: d.topic, value: d.count })));
        setDifficultyData(difficultyRes.data.map((d: any) => ({ name: d.difficulty, count: d.count })));
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Welcome back, Admin! 👋</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
              <BookOpen className="w-6 h-6 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Questions</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats?.total_questions ?? 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-lg">
              <Users className="w-6 h-6 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats?.total_users ?? 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg">
              <Activity className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Average Accuracy</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{(stats?.avg_accuracy ?? 0).toFixed(1)}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Difficulty Breakdown">
          <DifficultyBarChart data={difficultyData} />
        </Card>
        <Card title="Topics Breakdown">
          <TopicPieChart data={topicData} />
        </Card>
      </div>
      <div className="grid grid-cols-1">
         <Card title="Questions Over Time (Dummy Data)">
          <QuestionsLineChart data={[
              { name: 'Jan', questions: 20 },
              { name: 'Feb', questions: 30 },
              { name: 'Mar', questions: 25 },
              { name: 'Apr', questions: 40 },
              { name: 'May', questions: 35 },
              { name: 'Jun', questions: 50 },
            ]} />
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;