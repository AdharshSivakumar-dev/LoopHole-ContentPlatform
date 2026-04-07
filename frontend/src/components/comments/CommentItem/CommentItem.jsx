import React from 'react';
import './CommentItem.css';

const CommentItem = ({ comment }) => {
  return (
    <div className="comment-item anim-fade-up">
      <div className="comment-avatar">
        {comment.user_avatar ? (
          <img src={comment.user_avatar} alt="" />
        ) : (
          comment.user_name?.charAt(0) || 'U'
        )}
      </div>
      <div className="comment-content-box">
        <div className="comment-header">
          <span className="comment-author">{comment.user_name}</span>
          <span className="comment-date">
            {new Date(comment.created_at).toLocaleDateString()}
          </span>
        </div>
        <div className="comment-body">
          {comment.body}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;
