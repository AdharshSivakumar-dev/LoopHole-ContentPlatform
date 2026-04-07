import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button/Button';
import './Subscribe/Subscribe.css'; // Reusing subscribe styles

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const navigate = useNavigate();

  return (
    <div className="subscribe-page anim-fade-in">
      <div className="subscribe-card" style={{ textAlign: 'center', borderColor: 'var(--color-success)' }}>
        <div style={{ fontSize: '56px', marginBottom: '16px' }}>🎉</div>
        <h1 style={{ color: 'var(--color-success)' }}>Payment Successful!</h1>
        <p className="subscribe-subtitle">
          Your subscription is now active. You have full access to premium content.
        </p>
        <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Session ID: {sessionId}</p>

        <div className="subscribe-actions" style={{ marginTop: '32px' }}>
          <Button size="lg" onClick={() => navigate('/dashboard/user')}>Go to My Library</Button>
          <Button variant="secondary" onClick={() => navigate('/')}>Browse Home</Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
