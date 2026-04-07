import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const RevenueChart = ({ data }) => {
  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
          <XAxis dataKey="date" tick={{fontSize: 12, fill: '#86868B'}} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={(val) => `₹${val}`} tick={{fontSize: 12, fill: '#86868B'}} tickLine={false} axisLine={false} />
          <Tooltip 
            cursor={{fill: 'rgba(255,255,255,0.05)'}}
            contentStyle={{ backgroundColor: '#1A1A1A', borderRadius: '8px', border: '1px solid var(--color-border)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', color: '#fff' }}
            formatter={(value) => [`₹${value}`, 'Revenue']}
          />
          <Bar dataKey="amount" fill="var(--color-accent)" radius={[4, 4, 0, 0]} barSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;
