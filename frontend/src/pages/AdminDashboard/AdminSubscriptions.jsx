import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './AdminDashboard.css';

const AdminSubscriptions = () => {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchSubs();
  }, [page, status]);

  const fetchSubs = async () => {
    try {
      setLoading(true);
      let url = `/admin/subscriptions?skip=${page * 20}&limit=20`;
      if (status) url += `&status=${status}`;
      
      const res = await api.get(url);
      setSubs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page anim-fade-in">
      <div className="admin-header">
        <h1>Manage Subscriptions</h1>
      </div>

      <div className="admin-controls">
        <select value={status} onChange={(e) => {setStatus(e.target.value); setPage(0);}}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="admin-table-card">
        {loading ? (
          <div className="admin-loading">Loading subscriptions...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Subscriber ID</th>
                <th>Creator ID</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>Expiry Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {subs.length === 0 ? (
                <tr><td colSpan="6" style={{textAlign:'center'}}>No subscriptions found.</td></tr>
              ) : subs.map(s => (
                <tr key={s.id}>
                  <td><span style={{fontSize:'12px', fontFamily:'monospace'}}>{s.subscriber_id.substring(0,8)}...</span></td>
                  <td><span style={{fontSize:'12px', fontFamily:'monospace'}}>{s.creator_id.substring(0,8)}...</span></td>
                  <td>
                    <span className={`badge badge-${s.status === 'active' ? 'green' : s.status === 'expired' ? 'gold' : 'red'}`}>
                      {s.status.toUpperCase()}
                    </span>
                  </td>
                  <td>{new Date(s.start_date).toLocaleDateString()}</td>
                  <td>{new Date(s.expiry_date).toLocaleDateString()}</td>
                  <td className="table-title">${s.amount_paid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        <div className="pagination">
          <Button variant="secondary" size="sm" onClick={() => setPage(page - 1)} disabled={page === 0}>Previous</Button>
          <span style={{fontSize: '14px', color: 'var(--color-text-muted)'}}>Page {page + 1}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage(page + 1)} disabled={subs.length < 20}>Next</Button>
        </div>
      </div>
    </div>
  );
};

export default AdminSubscriptions;
