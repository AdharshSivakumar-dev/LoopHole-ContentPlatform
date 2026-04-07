import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import RevenueChart from '../../components/charts/RevenueChart';
import UserGrowthChart from '../../components/charts/UserGrowthChart';
import SubscriptionPieChart from '../../components/charts/SubscriptionPieChart';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [users, setUsers] = useState([]);
  const [subs, setSubs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sumRes, revRes, userRes, subRes] = await Promise.all([
        api.get('/admin/analytics/summary'),
        api.get('/admin/analytics/revenue?period=30'),
        api.get('/admin/analytics/users?period=30'),
        api.get('/admin/analytics/subscriptions')
      ]);
      setSummary(sumRes.data);
      setRevenue(revRes.data);
      setUsers(userRes.data);
      setSubs(subRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !summary) return <div className="admin-loading">Loading Analytics...</div>;

  return (
    <div className="admin-page anim-fade-in">
      <div className="admin-header">
        <h1>Admin Overview</h1>
        <div className="date-banner">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="card-icon">👥</div>
          <div className="card-info">
            <span className="stat-label">Total Users</span>
            <span className="stat-value">{summary.total_users}</span>
            <span className="stat-trend">Creators: {summary.total_creators}</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="card-icon">✅</div>
          <div className="card-info">
            <span className="stat-label">Active Subs</span>
            <span className="stat-value">{summary.active_subscriptions}</span>
            <span className="stat-trend positive">Recurring access</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="card-icon">💰</div>
          <div className="card-info">
            <span className="stat-label">Total Revenue</span>
            <span className="stat-value">₹{summary.total_revenue}</span>
            <span className="stat-trend positive">Lifetime</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="card-icon">📄</div>
          <div className="card-info">
            <span className="stat-label">Content Pieces</span>
            <span className="stat-value">{summary.content_count}</span>
            <span className="stat-trend">In database</span>
          </div>
        </div>
      </div>

      <div className="admin-chart-row">
        <div className="admin-chart-card full-width">
          <h3>Revenue (Last 30 Days)</h3>
          <RevenueChart data={revenue.length ? revenue : [{date: 'Today', amount: 0}]} />
        </div>
      </div>

      <div className="admin-chart-row split">
        <div className="admin-chart-card half-width">
          <h3>User Signups (Last 30 Days)</h3>
          <UserGrowthChart data={users.length ? users : [{date: 'Today', count: 0}]} />
        </div>
        <div className="admin-chart-card half-width">
          <h3>Subscription Status breakdown</h3>
          <SubscriptionPieChart data={subs.breakdown} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
