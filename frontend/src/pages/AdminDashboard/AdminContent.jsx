import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './AdminDashboard.css';

const AdminContent = () => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchContent();
  }, [page, search]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      let url = `/admin/content?skip=${page * 20}&limit=20`;
      if (search) url += `&search=${search}`;
      
      const res = await api.get(url);
      setContent(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this content permanently?')) return;
    try {
      await api.delete(`/admin/content/${id}`);
      fetchContent();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-page anim-fade-in">
      <div className="admin-header">
        <h1>Manage Content</h1>
      </div>

      <div className="admin-controls">
        <div className="admin-search-wrap">
          <input 
            type="text" 
            placeholder="Search title..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-card">
        {loading ? (
          <div className="admin-loading">Loading content...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ext</th>
                <th>Title</th>
                <th>Creator ID</th>
                <th>Type</th>
                <th>Access</th>
                <th>Views</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {content.length === 0 ? (
                <tr><td colSpan="8" style={{textAlign:'center'}}>No content found.</td></tr>
              ) : content.map(c => (
                <tr key={c.id}>
                  <td>
                    {c.thumbnail_url ? (
                      <img src={c.thumbnail_url} alt="" style={{width: '60px', height: '34px', objectFit:'cover', borderRadius:'4px'}} />
                    ) : (
                      <div style={{width: '60px', height: '34px', background:'var(--color-border)', borderRadius:'4px'}}></div>
                    )}
                  </td>
                  <td className="table-title">{c.title}</td>
                  <td><span style={{fontSize:'12px', fontFamily:'monospace'}}>{c.creator_id.substring(0,8)}...</span></td>
                  <td style={{textTransform:'capitalize'}}>{c.content_type}</td>
                  <td>{c.is_premium ? <span className="badge badge-gold">Premium</span> : <span className="badge badge-green">Free</span>}</td>
                  <td>{c.view_count}</td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="table-actions">
                    <button className="action-btn delete" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        <div className="pagination">
          <Button variant="secondary" size="sm" onClick={() => setPage(page - 1)} disabled={page === 0}>Previous</Button>
          <span style={{fontSize: '14px', color: 'var(--color-text-muted)'}}>Page {page + 1}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage(page + 1)} disabled={content.length < 20}>Next</Button>
        </div>
      </div>
    </div>
  );
};

export default AdminContent;
