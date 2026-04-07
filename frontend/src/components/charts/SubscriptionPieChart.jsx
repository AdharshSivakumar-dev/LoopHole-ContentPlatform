import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = {
  active: '#6C63FF',
  expired: '#F59E0B',
  cancelled: '#EF4444'
};

const SubscriptionPieChart = ({ data }) => {
  // data comes as { active: x, expired: y, cancelled: z }
  const plotData = [
    { name: 'Active', value: data.active, color: COLORS.active },
    { name: 'Expired', value: data.expired, color: COLORS.expired },
    { name: 'Cancelled', value: data.cancelled, color: COLORS.cancelled }
  ].filter(d => d.value > 0);

  if (plotData.length === 0) {
    return <div style={{height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)'}}>No subscription data</div>;
  }

  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={plotData}
            cx="50%"
            cy="45%"
            startAngle={90}
            endAngle={-270}
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {plotData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1A1A1A', borderRadius: '8px', border: '1px solid var(--color-border)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', color: '#fff' }}
            formatter={(value, name) => [value, name]}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '16px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SubscriptionPieChart;
