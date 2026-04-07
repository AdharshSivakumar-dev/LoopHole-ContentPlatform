import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'calc(100vh - 72px)', textAlign:'center', padding:'24px'}}>
      <h1 style={{fontSize:'80px', fontWeight:800, color:'var(--color-primary)', margin:0, lineHeight:1}}>404</h1>
      <h2 style={{fontSize:'24px', fontWeight:700, margin:'16px 0', color:'var(--color-text)'}}>Page Not Found</h2>
      <p style={{color:'var(--color-text-muted)', marginBottom:'32px', maxWidth:'400px'}}>We couldn't find the loop you're looking for. It might have been moved or deleted.</p>
      <Button onClick={() => navigate('/')}>Go Back Home</Button>
    </div>
  );
};

export default NotFound;
