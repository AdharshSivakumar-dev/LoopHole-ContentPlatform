import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './AdminDashboard.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter, search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      let url = `/admin/users?skip=${page * 20}&limit=20`;
      if (search) url += `&search=${search}`;
      if (roleFilter) url += `&role=${roleFilter}`;
      
      const res = await api.get(url);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockToggle = async (id, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'unblock' : 'block'} this user?`)) return;
    try {
      await api.patch(`/admin/users/${id}/block`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently? This action cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const getRoleBadge = (role) => {
    if (role === 'admin') return <span className="badge badge-gold">Admin</span>;
    if (role === 'creator') return <span className="badge" style={{background: 'rgba(108, 99, 255, 0.1)', color: 'var(--color-accent)'}}>Creator</span>;
    return <span className="badge badge-green">Subscriber</span>;
  };

  return (
    <div className="admin-page anim-fade-in">
      <div className="admin-header">
        <h1>Manage Users</h1>
      </div>

      <div className="admin-controls">
        <div className="admin-search-wrap">
          <input 
            type="text" 
            placeholder="Search email or name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={roleFilter} onChange={(e) => {setRoleFilter(e.target.value); setPage(0);}}>
          <option value="">All Roles</option>
          <option value="subscriber">Subscribers</option>
          <option value="creator">Creators</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="admin-table-card">
        {loading ? (
          <div className="admin-loading">Loading users...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Avatar</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="7" style={{textAlign:'center'}}>No users found.</td></tr>
              ) : users.map(u => (
                <tr key={u.id}>
                  <td>
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt="" className="table-avatar" />
                    ) : (
                      <div className="table-avatar">{u.full_name?.charAt(0) || 'U'}</div>
                    )}
                  </td>
                  <td className="table-title">{u.full_name || 'Anonymous'}</td>
                  <td>{u.email}</td>
                  <td>{getRoleBadge(u.role)}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    {u.is_blocked ? <span className="badge badge-red">Blocked</span> : <span className="badge badge-green">Active</span>}
                  </td>
                  <td className="table-actions">
                    <button className="action-btn edit" onClick={() => handleBlockToggle(u.id, u.is_blocked)}>
                      {u.is_blocked ? 'Unblock' : 'Block'}
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(u.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        <div className="pagination">
          <Button variant="secondary" size="sm" onClick={() => setPage(page - 1)} disabled={page === 0}>Previous</Button>
          <span style={{fontSize: '14px', color: 'var(--color-text-muted)'}}>Page {page + 1}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage(page + 1)} disabled={users.length < 20}>Next</Button>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
