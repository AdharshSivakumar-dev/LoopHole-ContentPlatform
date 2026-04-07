import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import ContentForm from '../../components/content/ContentForm/ContentForm';
import RevenueChart from '../../components/charts/RevenueChart';
import './CreatorDashboard.css';

const CreatorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contentList, setContentList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    fetchDashboard();
    fetchContent();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard/creator');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContent = async () => {
    try {
      const userRes = await api.get('/auth/me');
      const creator_id = userRes.data.id;
      const res = await api.get(`/content?creator_id=${creator_id}`);
      setContentList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this content?")) return;
    try {
      await api.delete(`/content/${id}`);
      fetchContent();
      fetchDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const openNewModal = () => {
    setEditItem(null);
    setIsModalOpen(true);
  };

  const handleFormSuccess = () => {
    setIsModalOpen(false);
    fetchContent();
    fetchDashboard();
  };

  if (loading || !data) return <div className="dash-loading">Loading Dashboard...</div>;

  return (
    <div className="dashboard-page anim-fade-in">
      <div className="dash-header">
        <h1>Creator Dashboard</h1>
        <Button onClick={openNewModal}>+ New Content</Button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Subscribers</div>
          <div className="stat-value">{data.total_subscribers}</div>
          <div className="stat-trend positive">Active readers</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{data.total_revenue}</div>
          <div className="stat-trend">Lifetime</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Content Pieces</div>
          <div className="stat-value">{data.content_count}</div>
          <div className="stat-trend positive">Published</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Views</div>
          <div className="stat-value">{data.views_total}</div>
          <div className="stat-trend positive">Across all content</div>
        </div>
      </div>

      <div className="dash-row">
        <div className="dash-chart-card">
          <h3>Revenue Overview</h3>
          <RevenueChart data={data.chart_data || []} />
        </div>
      </div>

      <div className="dash-content-list">
        <h3>My Content</h3>
        <div className="table-responsive">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Access</th>
                <th>Views</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contentList.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No content yet. Create something!</td></tr>
              ) : contentList.map(c => (
                <tr key={c.id}>
                  <td className="table-title">{c.title}</td>
                  <td>
                    {c.is_premium ? (
                      <span className="badge badge-gold">Premium</span>
                    ) : (
                      <span className="badge badge-green">Free</span>
                    )}
                  </td>
                  <td>{c.view_count}</td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="table-actions">
                    <button className="action-btn edit" onClick={() => { setEditItem(c); setIsModalOpen(true); }}>Edit</button>
                    <button className="action-btn delete" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editItem ? "Edit Content" : "New Content"}>
        <ContentForm onSuccess={handleFormSuccess} onCancel={() => setIsModalOpen(false)} initialData={editItem} />
      </Modal>
    </div>
  );
};

export default CreatorDashboard;
