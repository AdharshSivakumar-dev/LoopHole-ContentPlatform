import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import Button from '../../components/common/Button/Button';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data);
      
      const destination = location.state?.from || (
        res.data.user.role === 'admin' ? '/admin' : 
        res.data.user.role === 'creator' ? '/dashboard/creator' : '/'
      );
      
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container anim-fade-in">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <img src="/src/assets/logo.png" alt="LoopHole Logo" className="auth-logo" />
          <h2>Welcome back to LoopHole.</h2>
          <p>Sign in to access premium content and manage your subscriptions.</p>
        </div>
      </div>
      
      <div className="auth-form-panel">
        <div className="auth-form-wrapper anim-fade-up">
          <h1>Sign In</h1>
          <p className="auth-subtitle">Don't have an account? <Link to="/register">Register here</Link></p>
          
          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="auth-error">{error}</div>}
            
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
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
