import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './Home.css';

const Home = () => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'free', 'premium'
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchContent();
  }, [filter, location.search]);

  const fetchContent = async (searchTerm = '') => {
    setLoading(true);
    try {
      let url = `/content?limit=20`;
      if (filter === 'free') url += '&is_premium=false';
      if (filter === 'premium') url += '&is_premium=true';
      if (searchTerm) url += `&search=${searchTerm}`;
      
      const searchParams = new URLSearchParams(location.search);
      const creatorId = searchParams.get('creator');
      if (creatorId) {
        url += `&creator_id=${creatorId}`;
      }
      
      const res = await api.get(url);
      setContent(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchContent(search);
  };

  return (
    <div className="home-page anim-fade-in">
      <section className="hero">
        <h1 className="hero-title">
          <span className="gradient-text">Create. Subscribe. Loop.</span>
        </h1>
        <p className="hero-subtitle">The premium ecosystem for creators and their biggest fans.</p>
        <div className="hero-cta">
          <Button size="lg" onClick={() => navigate('/register')}>Start Creating</Button>
          <Button size="lg" variant="secondary" onClick={() => document.getElementById('browse').scrollIntoView({behavior: 'smooth'})}>Browse Content</Button>
        </div>
      </section>

      <section className="content-section" id="browse">
        <div className="content-controls">
          <div className="filter-tabs">
            <button className={`tab-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
            <button className={`tab-pill ${filter === 'free' ? 'active' : ''}`} onClick={() => setFilter('free')}>Free</button>
            <button className={`tab-pill ${filter === 'premium' ? 'active' : ''}`} onClick={() => setFilter('premium')}>Premium</button>
          </div>
          
          <form className="search-bar" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Search content..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" variant="secondary" size="sm">Search</Button>
          </form>
        </div>

        <div className="content-grid">
          {loading ? (
            Array(6).fill().map((_, i) => <div key={i} className="content-card skeleton anim-skeleton"></div>)
          ) : content.length === 0 ? (
            <div className="empty-state">No content found.</div>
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
                    <div className="creator-avatar">
                      {c.creator_avatar ? <img src={c.creator_avatar} alt="" /> : c.creator_name?.charAt(0) || 'U'}
                    </div>
                    <span>{c.creator_name}</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
