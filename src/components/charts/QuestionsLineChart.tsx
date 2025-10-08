import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface LineChartData {
    name: string;
    questions: number;
}

interface QuestionsLineChartProps {
    data: LineChartData[];
}

const QuestionsLineChart: React.FC<QuestionsLineChartProps> = ({ data }) => {
  const { theme } = useTheme();
  const tickColor = theme === 'dark' ? '#f9fafb' : '#6b7280';
  
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 20,
          left: -10,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
        <XAxis dataKey="name" tick={{ fill: tickColor }} />
        <YAxis tick={{ fill: tickColor }} />
        <Tooltip
            contentStyle={{
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
            }}
        />
        <Legend wrapperStyle={{ color: tickColor }}/>
        <Line type="monotone" dataKey="questions" stroke="#00BFA5" activeDot={{ r: 8 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default QuestionsLineChart;