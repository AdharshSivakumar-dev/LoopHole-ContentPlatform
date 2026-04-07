import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import Button from '../../common/Button/Button';
import './PremiumLock.css';

const PremiumLock = ({ creatorId, creatorName, children }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleSubscribeClick = () => {
    if (!user) {
      navigate('/login', { state: { from: `/subscribe/${creatorId}` } });
    } else {
      navigate(`/subscribe/${creatorId}`);
    }
  };

  return (
    <div className="premium-lock-wrapper">
      <div className="premium-content-blurred">
        {children}
      </div>
      <div className="premium-overlay anim-fade-in">
        <div className="premium-card">
          <div className="lock-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h3>Premium Content</h3>
          <p>Subscribe to <strong>{creatorName}</strong> to unlock this content and everything else they create.</p>
          <div className="premium-benefits">
            <span>✨ Full access to all premium posts</span>
            <span>💬 Exclusive comments</span>
            <span>🚀 Support the creator directly</span>
          </div>
          <Button size="lg" onClick={handleSubscribeClick} style={{width: '100%', marginTop: '8px'}}>
            Subscribe to Unlock
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PremiumLock;
