import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button/Button';
import './Subscribe/Subscribe.css';

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <div className="subscribe-page anim-fade-in">
      <div className="subscribe-card" style={{textAlign: 'center'}}>
        <div style={{fontSize: '56px', marginBottom: '16px'}}>⚠️</div>
        <h1>Payment Cancelled</h1>
        <p className="subscribe-subtitle">
          You cancelled the checkout process. You have not been charged.
        </p>
        <div className="subscribe-actions" style={{marginTop: '32px'}}>
          <Button onClick={() => navigate(-1)}>Try Again</Button>
          <Button variant="secondary" onClick={() => navigate('/')}>Return Home</Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
