import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Button from '../../components/common/Button/Button';
import './Creators.css';

const Creators = () => {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const res = await api.get('/creators');
        setCreators(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCreators();
  }, []);

  const filteredCreators = creators.filter(c => 
    c.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="creators-page anim-fade-in">
      <div className="creators-header">
        <h1>Discover Creators</h1>
        <p>Find and support the best creators on LoopHole.</p>
        <div className="creators-search">
          <input 
            type="text" 
            placeholder="Search creators by name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="creators-loading">Loading Creators...</div>
      ) : (
        <div className="creators-grid">
          {filteredCreators.length === 0 ? (
            <div className="empty-state">No creators found.</div>
          ) : (
            filteredCreators.map(creator => (
              <div key={creator.id} className="creator-card card anim-fade-up">
                <div className="creator-card-bg"></div>
                <div className="creator-card-avatar">
                  {creator.avatar_url ? (
                    <img src={creator.avatar_url} alt={creator.full_name} />
                  ) : (
                    creator.full_name?.charAt(0) || 'C'
                  )}
                </div>
                <div className="creator-card-info">
                  <h3>{creator.full_name}</h3>
                  <p className="creator-card-bio">
                    {creator.bio ? creator.bio : 'No bio available yet.'}
                  </p>
                  <div className="creator-card-stats">
                    <span className="badge badge-creator">{creator.content_count} Posts</span>
                    <span className="badge badge-subscriber">{creator.subscriber_count} Subs</span>
                  </div>
                </div>
                <div className="creator-card-actions">
                  <Button variant="primary" size="sm" onClick={() => navigate(`/subscribe/${creator.id}`)}>Subscribe</Button>
                  <Button variant="secondary" size="sm" onClick={() => navigate(`/?creator=${creator.id}`)}>View Content</Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Creators;
