import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './CreatorProfile.css';

const CreatorProfile = () => {
  const { id } = useParams();
  const [creator, setCreator] = useState(null);
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/users/${id}/profile`);
        setCreator(res.data.creator);
        setContent(res.data.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleSubscribe = async () => {
    setSubscribing(true);
    try {
      const res = await api.post('/subscriptions/create-session', { creator_id: id });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initiate subscription');
      setSubscribing(false);
    }
  };

  if (loading) return <div className="profile-loading anim-skeleton">Loading Profile...</div>;
  if (!creator) return <div className="profile-error">Creator not found</div>;

  return (
    <div className="creator-profile-page anim-fade-in">
      <div className="profile-header">
        <div className="profile-avatar">
          {creator.avatar_url ? <img src={creator.avatar_url} alt="" /> : creator.full_name?.charAt(0) || 'U'}
        </div>
        <div className="profile-info">
          <h1>{creator.full_name}</h1>
          <p>{creator.email}</p>
        </div>
        <div className="profile-actions">
          <Button size="lg" onClick={handleSubscribe} disabled={subscribing}>
            {subscribing ? 'Processing...' : 'Subscribe ($9.99/mo)'}
          </Button>
        </div>
      </div>

      <div className="profile-content-section">
        <h2>Content by {creator.full_name}</h2>
        <div className="content-grid">
          {content.length === 0 ? (
            <p>No content available yet.</p>
          ) : (
            content.map(c => (
              <Link to={`/content/${c.id}`} key={c.id} className="content-card anim-fade-up">
                <div className="card-thumbnail">
                  {c.thumbnail_url ? (
                    <img src={c.thumbnail_url} alt={c.title} />
                  ) : (
                    <div className="thumbnail-placeholder"></div>
                  )}
                  {c.is_premium && <div className="premium-badge">💎 Premium</div>}
                </div>
                <div className="card-info">
                  <h3 className="card-title">{c.title}</h3>
                  <div className="card-creator">
                    <span>{c.view_count} views</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatorProfile;
