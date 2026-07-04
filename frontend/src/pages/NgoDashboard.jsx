import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';

export default function NgoDashboard() {
  const [feed, setFeed] = useState([]);
  const [profile, setProfile] = useState(null);
  const [selectedFeedback, setSelectedFeedback] = useState({});
  const { user, logout } = useContext(AuthContext);

  const fetchAvailableFood = async () => {
    if (!user) return;
    try {
      const res = await axios.get('http://localhost:5000/api/food/available', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setFeed(res.data);
    } catch (err) {
      console.error('Error fetching data');
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/auth/me', { headers: { Authorization: `Bearer ${user.token}` } });
        setProfile(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
    fetchAvailableFood();
  }, [user]);

  const claimFood = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/food/claim/${id}`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Food claimed successfully!');
      fetchAvailableFood();
    } catch (err) {
      alert('Claim processing error');
    }
  };

  const submitFeedback = async (listingId, restaurantId) => {
    const payload = selectedFeedback[listingId];
    if (!payload) return;
    try {
      await axios.post('http://localhost:5000/api/food/feedback', {
        listingId,
        restaurantId,
        rating: Number(payload.rating),
        comment: payload.comment
      }, { headers: { Authorization: `Bearer ${user.token}` } });
      alert('Feedback submitted');
      setSelectedFeedback((prev) => ({ ...prev, [listingId]: null }));
    } catch (err) {
      alert('Feedback failed');
    }
  };

  return (
    <div className="dashboard-card">
      <header className="dashboard-header">
        <div>
          <h1>NGO dashboard · {user?.name} 🏢</h1>
          <p className="muted-text">Review listings, claim pickups, and share feedback about food quality.</p>
        </div>
        <button className="secondary-btn" onClick={logout}>Sign out</button>
      </header>
      <ProfileCard user={profile} />
      <div className="info-grid">
        <div className="info-box">
          <strong>How NGOs use this</strong>
          <span>Review nearby food offers, claim pickups, and provide feedback so restaurants can improve food quality.</span>
        </div>
        <div className="info-box">
          <strong>Community impact</strong>
          <span>Each claim helps reduce hunger while supporting more responsible food distribution.</span>
        </div>
      </div>
      <h3>Available listings nearby</h3>
      <div className="feed-list">
        {feed.length === 0 ? <p>No surplus food posted right now.</p> : feed.map((item) => (
          <div key={item._id || item.id} className="feed-item">
            <div>
              <h4 style={{ margin: '0 0 8px 0' }}>{item.foodType}</h4>
              <p className="muted-text">📦 Provides <strong>{item.quantity}</strong> portions</p>
              <p className="muted-text">📍 {item.restaurant?.name} · {item.restaurant?.location}</p>
            </div>
            <div className="form-grid" style={{ minWidth: '240px' }}>
              <input className="input-field" type="number" min="1" max="5" placeholder="Rating 1-5" value={selectedFeedback[item._id || item.id]?.rating || ''} onChange={(e) => setSelectedFeedback({ ...selectedFeedback, [item._id || item.id]: { ...selectedFeedback[item._id || item.id], rating: e.target.value } })} />
              <input className="input-field" type="text" placeholder="Feedback comment" value={selectedFeedback[item._id || item.id]?.comment || ''} onChange={(e) => setSelectedFeedback({ ...selectedFeedback, [item._id || item.id]: { ...selectedFeedback[item._id || item.id], comment: e.target.value } })} />
              <button className="primary-btn" onClick={() => submitFeedback(item._id || item.id, item.restaurant?._id || item.restaurant?.id)}>Send feedback</button>
              <button className="secondary-btn" onClick={() => claimFood(item._id || item.id)}>Claim pickup</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}