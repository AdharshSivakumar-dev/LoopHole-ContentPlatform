import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import Modal from '../../components/common/Modal/Modal';
import './SubscriberDashboard.css';

const SubscriberDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [subToCancel, setSubToCancel] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard/user');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (id) => {
    setSubToCancel(id);
    setIsCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    try {
      await api.post(`/subscriptions/${subToCancel}/cancel`);
      setIsCancelModalOpen(false);
      setSubToCancel(null);
      alert('Subscription canceled successfully.');
      fetchDashboard();
    } catch (err) {
      console.error(err);
      alert('Failed to cancel subscription');
    }
  };

  if (loading || !data) return <div className="dash-loading">Loading Library...</div>;

  return (
    <div className="dashboard-page anim-fade-in">
      <div className="dash-header">
        <h1>My Library</h1>
        <Button onClick={() => navigate('/')}>Explore Content</Button>
      </div>

      <div className="stats-grid" style={{gridTemplateColumns: 'repeat(2, 1fr)'}}>
        <div className="stat-card">
          <div className="stat-label">Active Subscriptions</div>
          <div className="stat-value">{data.active_subscriptions.length}</div>
          <div className="stat-trend positive">Creators supported</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Accessible Premium Content</div>
          <div className="stat-value">{data.accessible_content_count}</div>
          <div className="stat-trend">Posts unlocked</div>
        </div>
      </div>

      <div className="dash-content-list" style={{marginBottom: '32px'}}>
        <h3>Active Subscriptions</h3>
        {data.active_subscriptions.length === 0 ? (
          <div className="empty-state">
            <p>You haven't subscribed to any creators yet.</p>
            <Button size="sm" onClick={() => navigate('/')}>Find Creators</Button>
          </div>
        ) : (
          <div className="subscriptions-grid">
            {data.active_subscriptions.map((sub, i) => (
              <div key={i} className="subscription-card">
                <div className="creator-avatar">
                   {sub.creator_avatar ? <img src={sub.creator_avatar} alt="" /> : sub.creator_name?.charAt(0) || 'U'}
                </div>
                <div className="sub-info">
                  <h4>{sub.creator_name}</h4>
                  <p>Renews {new Date(sub.expiry_date).toLocaleDateString()}</p>
                </div>
                <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                  <Button variant="secondary" size="sm" onClick={() => navigate(`/?search=${sub.creator_name}`)}>View Content</Button>
                  <Button variant="danger" size="sm" onClick={() => handleCancelClick(sub.id)} style={{background: 'var(--color-danger)', borderColor: 'var(--color-danger)'}}>Cancel</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dash-content-list">
        <h3>Billing History</h3>
        <div className="table-responsive">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.billing_history.length === 0 ? (
                <tr><td colSpan="3" style={{textAlign:'center'}}>No billing history.</td></tr>
              ) : data.billing_history.map(b => (
                <tr key={b.id}>
                  <td>{new Date(b.date).toLocaleDateString()}</td>
                  <td className="table-title">${b.amount_paid}</td>
                  <td>
                    <span className={`badge badge-${b.status === 'active' ? 'active' : b.status === 'canceled' ? 'cancelled' : 'expired'}`}>
                      {b.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isCancelModalOpen} 
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Subscription"
      >
        <div className="cancel-modal-content">
          <p>Are you sure you want to cancel this subscription? You will lose access to premium content once it expires.</p>
          <div className="modal-actions" style={{marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end'}}>
            <Button variant="secondary" onClick={() => setIsCancelModalOpen(false)}>Keep Subscription</Button>
            <Button variant="danger" onClick={confirmCancel} style={{background: 'var(--color-danger)'}}>Confirm Cancellation</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SubscriberDashboard;
