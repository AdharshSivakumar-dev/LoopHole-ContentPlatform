import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import PremiumLock from '../../components/content/PremiumLock/PremiumLock';
import CommentSection from '../../components/comments/CommentSection/CommentSection';
import './ContentDetail.css';

const ContentDetail = () => {
  const { id } = useParams();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await api.get(`/content/${id}`);
        setContent(res.data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Content not found');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id]);

  if (loading) return <div className="detail-loading anim-skeleton">Loading content...</div>;
  if (error || !content) return <div className="detail-error">{error || 'Something went wrong'}</div>;

  const renderBody = () => {
    if (content.is_locked) {
      return (
        <PremiumLock creatorId={content.creator_id} creatorName={content.creator_name}>
          <div className="dummy-content-body">
            <h3>Secret Premium Body Title</h3>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut ut ullamcorper dolor, vel molestie neque. Phasellus finibus enim nec leo vehicula vestibulum. Integer sit amet erat non enim cursus interdum non sed nunc. Donec bibendum id lorem sed eleifend.</p>
            <p>Aliquam erat volutpat. Mauris eu lacus ut dolor tincidunt cursus nec sed nulla. Proin in varius turpis...</p>
          </div>
        </PremiumLock>
      );
    }
    
    return (
      <div className="content-body">
        {content.body?.split('\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="content-detail-page anim-fade-in">
      <div className="content-hero">
        <div className="hero-thumbnail">
          {content.thumbnail_url ? (
            <img src={content.thumbnail_url} alt={content.title} />
          ) : (
            <div className="thumbnail-placeholder"></div>
          )}
        </div>
        <div className="content-header">
          {content.is_premium && <span className="premium-label">💎 Premium</span>}
          <h1 className="content-title">{content.title}</h1>
          
          <div className="content-meta">
            <div className="meta-creator" onClick={() => navigate(`/`)}>
              <div className="creator-avatar">
                {content.creator_avatar ? <img src={content.creator_avatar} alt="" /> : content.creator_name?.charAt(0)}
              </div>
              <span className="creator-name">{content.creator_name}</span>
            </div>
            <div className="meta-stats">
              <span>{content.view_count} views</span>
              <span>•</span>
              <span>{new Date(content.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          
          {content.description && <p className="content-description">{content.description}</p>}
        </div>
      </div>
      
      <div className="content-main-area">
        {renderBody()}
      </div>

      {!content.is_locked && (
        <div className="comments-section-wrapper">
          <CommentSection contentId={id} />
        </div>
      )}
    </div>
  );
};

export default ContentDetail;
