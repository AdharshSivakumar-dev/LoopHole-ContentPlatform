import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import Button from '../../components/common/Button/Button';
import './Profile.css';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [editing, setEditing] = useState(false);

  // Edit fields
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profRes, dashRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/dashboard/user')
      ]);
      setProfile(profRes.data);
      setFullName(profRes.data.full_name || '');
      setBio(profRes.data.bio || '');
      setDashboard(dashRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/auth/profile', {
        full_name: fullName,
        bio: bio
      });
      setProfile(res.data);
      setEditing(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    }
  };

  if (loading || !profile || !dashboard) return <div className="profile-loading sub-dash">Loading Profile...</div>;

  return (
    <div className="profile-page anim-fade-in">
      <div className="profile-header card">
        <div className="profile-header-main">
          <div className="profile-avatar-large">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" />
            ) : (
              profile.full_name?.charAt(0) || profile.email.charAt(0).toUpperCase()
            )}
          </div>
          <div className="profile-info-large">
            {!editing ? (
              <>
                <h1>{profile.full_name} <span style={{fontSize: '14px', marginLeft: '8px'}} className={`badge badge-${profile.role}`}>{profile.role}</span></h1>
                <p className="profile-email">{profile.email}</p>
                <p className="profile-date">Joined {new Date(profile.created_at).toLocaleDateString()}</p>
                {profile.bio && <p className="profile-bio">{profile.bio}</p>}
                <div style={{marginTop: '16px', display: 'flex', gap: '12px'}}>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit Profile</Button>
                  <Button size="sm" variant="primary" onClick={() => navigate(profile.role === 'creator' ? '/dashboard/creator' : '/dashboard/user')}>Go to Dashboard</Button>
                </div>
              </>
            ) : (
              <form className="profile-edit-form" onSubmit={handleUpdateProfile}>
                <div>
                  <label>Full Name</label>
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div>
                  <label>Bio</label>
                  <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows="3" placeholder="Tell us about yourself..." />
                </div>
                <div className="edit-actions">
                  <Button size="sm" variant="primary" type="submit">Save</Button>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="profile-tabs">
        <button 
          className={`tab-btn ${activeTab === 'subscriptions' ? 'active' : ''}`}
          onClick={() => setActiveTab('subscriptions')}
        >
          My Subscriptions
        </button>
        <button 
          className={`tab-btn ${activeTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveTab('billing')}
        >
          Billing History
        </button>
        
      </div>

      <div className="tab-content card">
        {activeTab === 'subscriptions' && (
          <div>
            <h3>Active & Past Subscriptions</h3>
            {dashboard.active_subscriptions.length === 0 ? (
              <div className="empty-state">
                <p>You haven't subscribed to any creators yet.</p>
                <Button size="sm" onClick={() => navigate('/creators')}>Explore Creators</Button>
              </div>
            ) : (
              <div className="subscriptions-grid">
                {dashboard.active_subscriptions.map((sub, i) => {
                  const isActive = new Date(sub.expiry_date) > new Date();
                  return (
                    <div key={i} className="subscription-card">
                      <div className="creator-avatar">
                         {sub.creator_avatar ? <img src={sub.creator_avatar} alt="" /> : sub.creator_name?.charAt(0) || 'U'}
                      </div>
                      <div className="sub-info">
                        <h4>{sub.creator_name}</h4>
                        <p>{isActive ? 'Renews' : 'Expired'} {new Date(sub.expiry_date).toLocaleDateString()}</p>
                        <span className={`badge badge-${isActive ? 'active' : 'expired'}`}>{isActive ? 'Active' : 'Expired'}</span>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/?creator=${sub.creator_id}`)}>View Content</Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'billing' && (
          <div>
            <h3>Billing History</h3>
            <div className="table-responsive">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Creator</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.billing_history.length === 0 ? (
                    <tr><td colSpan="4" style={{textAlign:'center'}}>No billing history.</td></tr>
                  ) : dashboard.billing_history.map(b => (
                    <tr key={b.id}>
                      <td>{new Date(b.date).toLocaleDateString()}</td>
                      <td>Creator #{b.creator_id.substring(0, 8)}</td>
                      <td className="table-title">₹{b.amount_paid}</td>
                      <td>
                        <span className={`badge badge-${b.status === 'active' ? 'active' : b.status === 'canceled' ? 'cancelled' : 'expired'}`}>
                          {b.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan="2" style={{textAlign:'right', fontWeight:'bold'}}>Total Spent:</td>
                    <td colSpan="2" style={{fontWeight:'bold', color: 'var(--color-accent)'}}>
                      ₹{dashboard.billing_history.reduce((sum, curr) => sum + curr.amount_paid, 0).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
