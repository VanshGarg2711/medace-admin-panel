import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface DifficultyData {
    name: string;
    count: number;
}

interface DifficultyBarChartProps {
    data: DifficultyData[];
}

const DifficultyBarChart: React.FC<DifficultyBarChartProps> = ({ data }) => {
    const { theme } = useTheme();
    const tickColor = theme === 'dark' ? '#f9fafb' : '#6b7280';
    const fills = { Easy: '#82ca9d', Medium: '#8884d8', Hard: '#ffc658' };

    const chartData = data.map(d => ({...d, fill: fills[d.name as keyof typeof fills] || '#8884d8'}));

    return (
        <ResponsiveContainer width="100%" height={300}>
        <BarChart
            data={chartData}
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
                cursor={{ fill: 'rgba(128, 128, 128, 0.1)' }}
                contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
                }}
            />
            <Bar dataKey="count" />
        </BarChart>
        </ResponsiveContainer>
    );
};

export default DifficultyBarChart;