import React, { useState } from 'react';
import api from '../../../api/axios';
import Button from '../../common/Button/Button';
import './ContentForm.css';

const ContentForm = ({ onSuccess, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    body: initialData?.body || '',
    content_type: initialData?.content_type || 'text',
    is_premium: initialData?.is_premium || false,
    thumbnail_url: initialData?.thumbnail_url || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    setError('');

    try {
      if (initialData?.id) {
        await api.put(`/content/${initialData.id}`, formData);
      } else {
        await api.post('/content', formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="content-form-wrap" onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}
      
      <div className="form-group">
        <label>Content Title</label>
        <input 
          type="text" 
          name="title" 
          value={formData.title} 
          onChange={handleChange} 
          placeholder="e.g. 10 Tips for Better Code"
          required 
        />
      </div>

      <div className="form-group">
        <label>Short Description (Optional)</label>
        <textarea 
          name="description" 
          value={formData.description} 
          onChange={handleChange} 
          placeholder="Brief summary shown on cards"
          rows={2}
        />
      </div>

      <div className="form-group">
        <label>Main Body Content</label>
        <textarea 
          name="body" 
          value={formData.body} 
          onChange={handleChange} 
          placeholder="Write your full content here..."
          rows={6}
          className="body-textarea"
        />
      </div>

      <div className="form-row">
        <div className="form-group half">
          <label>Content Type</label>
          <select name="content_type" value={formData.content_type} onChange={handleChange}>
            <option value="text">Text / Article</option>
            <option value="video">Video Embed</option>
            <option value="file">File Resource</option>
          </select>
        </div>
        
        <div className="form-group half">
          <label>Thumbnail URL (Optional)</label>
          <input 
            type="url" 
            name="thumbnail_url" 
            value={formData.thumbnail_url} 
            onChange={handleChange} 
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="form-group toggle-group">
        <label className="toggle-label">
          <input 
            type="checkbox" 
            name="is_premium" 
            checked={formData.is_premium} 
            onChange={handleChange} 
            className="toggle-checkbox"
          />
          <span className="toggle-pill"></span>
          <span className="toggle-text">Premium Content (Only for subscribers)</span>
        </label>
      </div>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : (initialData?.id ? 'Update Content' : 'Publish Content')}
        </Button>
      </div>
    </form>
  );
};

export default ContentForm;
