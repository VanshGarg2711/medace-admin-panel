import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface TopicData {
    name: string;
    value: number;
}

interface TopicPieChartProps {
    data: TopicData[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

const TopicPieChart: React.FC<TopicPieChartProps> = ({ data }) => {
    const { theme } = useTheme();
    const tickColor = theme === 'dark' ? '#f9fafb' : '#6b7280';

    return (
        <ResponsiveContainer width="100%" height={300}>
        <PieChart>
            <Pie
            // FIX: Re-mapping data to a new array of objects to satisfy recharts' type requirements.
            // This is a common workaround for issues where recharts expects a data type with an index signature.
            data={data.map(d => ({ name: d.name, value: d.value }))}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            >
            {data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
            </Pie>
            <Tooltip
                contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
                }}
            />
            <Legend wrapperStyle={{ color: tickColor }}/>
        </PieChart>
        </ResponsiveContainer>
    );
};

export default TopicPieChart;