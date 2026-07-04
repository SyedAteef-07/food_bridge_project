import React from 'react';

export default function ProfileCard({ user, onEdit }) {
  return (
    <div className="profile-card">
      <div className="profile-avatar">
        {user?.profileImage ? <img src={`http://localhost:5000${user.profileImage}`} alt="profile" /> : '🏢'}
      </div>
      <div>
        <h3>{user?.name}</h3>
        <p className="muted-text">{user?.description || 'Reliable community partner'}</p>
        <p className="muted-text">📍 {user?.location}</p>
        <p className="muted-text">📞 {user?.phone || 'Not provided'}</p>
        <p className="muted-text">🌐 {user?.website || 'Not provided'}</p>
        <span className={`badge ${user?.verificationStatus === 'verified' ? 'verified' : 'pending'}`}>
          {user?.verificationStatus === 'verified' ? 'Verified' : 'Pending verification'}
        </span>
      </div>
      {onEdit && <button className="secondary-btn" onClick={onEdit}>Edit profile</button>}
    </div>
  );
}
