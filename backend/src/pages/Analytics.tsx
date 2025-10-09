import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import QuestionsLineChart from '../components/charts/QuestionsLineChart';
import DifficultyBarChart from '../components/charts/DifficultyBarChart';
import TopicPieChart from '../components/charts/TopicPieChart';
import api from '../api';

const Analytics: React.FC = () => {
  const [topicData, setTopicData] = useState([]);
  const [difficultyData, setDifficultyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [topicsRes, difficultyRes] = await Promise.all([
          api.get('/analytics/topics'),
          api.get('/analytics/difficulty'),
        ]);
        setTopicData(topicsRes.data.map((d: any) => ({ name: d.topic, value: d.count })));
        setDifficultyData(difficultyRes.data.map((d: any) => ({ name: d.difficulty, count: d.count })));
      } catch (error) {
        console.error("Failed to fetch analytics data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div>Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Analytics Overview</h2>
        <div>
          <select className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
            <option>All Time</option>
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Difficulty Breakdown">
          <DifficultyBarChart data={difficultyData} />
        </Card>
         <Card title="Topic Distribution">
          <TopicPieChart data={topicData} />
        </Card>
      </div>
      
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
  );
};

export default Analytics;