import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import Button from '../../components/common/Button/Button';
import './Subscribe.css';

const Subscribe = () => {
  const { creatorId } = useParams();
  const navigate = useNavigate();
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState('');
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [profRes, subRes] = await Promise.all([
          api.get(`/creators/${creatorId}`),
          api.get('/subscriptions/status')
        ]);
        setCreator(profRes.data);
        const sub = subRes.data.find(s => s.creator_id === creatorId && s.status === 'active');
        if (sub) {
          setAlreadySubscribed(true);
        }
      } catch (err) {
        setError('Creator not found');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [creatorId]);

  const handleSubscribe = async () => {
    setSubscribing(true);
    setError('');
    try {
      const res = await api.post('/subscriptions/create-session', { creator_id: creatorId });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to initiate checkout');
      setSubscribing(false);
    }
  };

  if (loading) return <div className="subscribe-page anim-fade-in"><div className="subscribe-card">Loading...</div></div>;
  if (!creator) return <div className="subscribe-page anim-fade-in"><div className="subscribe-card">Creator not found</div></div>;
  if (user?.id === creatorId) return <div className="subscribe-page anim-fade-in"><div className="subscribe-card">This is your profile.</div></div>;

  return (
    <div className="subscribe-page anim-fade-in">
      <div className="subscribe-card">
        <h1>Unlock Premium Access</h1>
        <p className="subscribe-subtitle">
          You are about to subscribe to <strong>{creator.full_name}</strong>.
          This will give you 30 days of full access to all their premium content.
        </p>
        
        {error && <div className="subscribe-error">{error}</div>}
        
        <div className="subscribe-features">
          <div className="feature-item">
            <span className="feature-icon">✨</span>
            <div className="feature-text">
              <h4>All Premium Content</h4>
              <p>Instantly access every locked video and article.</p>
            </div>
          </div>
          <div className="feature-item">
            <span className="feature-icon">💬</span>
            <div className="feature-text">
              <h4>Direct Support</h4>
              <p>Help your favorite creator keep making great stuff.</p>
            </div>
          </div>
        </div>

        <div className="subscribe-actions">
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={subscribing}>Go Back</Button>
          {!alreadySubscribed ? (
            <Button size="lg" onClick={handleSubscribe} disabled={subscribing}>
              {subscribing ? 'Processing...' : 'Proceed to Checkout (₹999)'}
            </Button>
          ) : (
            <Button size="lg" disabled={true} style={{background: 'var(--color-success)', cursor: 'not-allowed', color: 'white'}}>
              Already Subscribed ✓
            </Button>
          )}
        </div>
        {alreadySubscribed && (
          <div style={{marginTop: '16px', textAlign: 'center'}}>
            <Button variant="secondary" onClick={() => navigate(`/?creator=${creatorId}`)}>View Content</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subscribe;
