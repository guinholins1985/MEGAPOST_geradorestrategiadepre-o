import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ChartData } from '../types';

interface PriceChartProps {
  data: ChartData[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg">
          <p className="label font-bold text-slate-800 dark:text-slate-200">{`${label}`}</p>
          <p className="intro text-indigo-500 dark:text-indigo-400">{`Preço : R$ ${payload[0].value.toFixed(2)}`}</p>
        </div>
      );
    }
    return null;
};

const PriceChart: React.FC<PriceChartProps> = ({ data }) => {
  return (
    <div className="w-full h-80 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 5,
            right: 20,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis dataKey="name" tick={{ fill: 'currentColor' }} className="text-xs text-slate-600 dark:text-slate-400" />
          <YAxis tickFormatter={(value) => `R$${value}`} tick={{ fill: 'currentColor' }} className="text-xs text-slate-600 dark:text-slate-400"/>
          <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(239, 246, 255, 0.5)'}} />
          <Bar dataKey="price" name="Preço" fill="fill" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PriceChart;
