import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import Button from '../../components/common/Button/Button';
import './Register.css';

const Register = () => {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('subscriber'); // 'creator' or 'subscriber'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !fullName) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const res = await api.post('/auth/register', { email, password, full_name: fullName, role });
      login(res.data);
      if (res.data.user.role === 'creator') navigate('/dashboard/creator');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to register account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container anim-fade-in">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <img src="/src/assets/logo.png" alt="LoopHole Logo" className="auth-logo" />
          <h2>Join the ecosystem.</h2>
          <p>Create or subscribe to premium content that matters.</p>
        </div>
      </div>
      
      <div className="auth-form-panel">
        <div className="auth-form-wrapper anim-fade-up">
          <h1>Create Account</h1>
          <p className="auth-subtitle">Already have an account? <Link to="/login">Sign in</Link></p>
          
          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">{error}</div>}
            
            <div className="role-selector">
              <button 
                type="button" 
                className={`role-tab ${role === 'subscriber' ? 'active' : ''}`}
                onClick={() => setRole('subscriber')}
              >
                Subscriber
              </button>
              <button 
                type="button" 
                className={`role-tab ${role === 'creator' ? 'active' : ''}`}
                onClick={() => setRole('creator')}
              >
                Creator
              </button>
            </div>
            
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)} 
                placeholder="Full Name"
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="you@domain.com"
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <div className="password-input">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  className="toggle-password" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            
            <Button type="submit" size="lg" disabled={loading} style={{width: '100%', marginTop: '16px'}}>
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
