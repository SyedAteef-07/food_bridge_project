import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';

export default function RestaurantDashboard() {
  const [foodType, setFoodType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [profile, setProfile] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/auth/me', { headers: { Authorization: `Bearer ${user.token}` } });
        setProfile(res.data);
        const fb = await axios.get(`http://localhost:5000/api/food/feedback/${res.data.id}`);
        setFeedbacks(fb.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [user]);

  const handlePostFood = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/food/list',
        { foodType, quantity: Number(quantity) },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      alert('Food listing broadcasted live!');
      setFoodType('');
      setQuantity('');
    } catch (err) {
      alert('Failed posting supply');
    }
  };

  return (
    <div className="dashboard-card">
      <header className="dashboard-header">
        <div>
          <h1>Welcome, {user?.name} 🍳</h1>
          <p className="muted-text">Share surplus meals with nearby NGOs in a trusted, professional way.</p>
        </div>
        <button className="secondary-btn" onClick={logout}>Sign out</button>
      </header>
      <ProfileCard user={profile} />
      <div className="info-grid">
        <div className="info-box">
          <strong>Mission</strong>
          <span>Reduce food waste while helping nearby communities receive nutritious meals.</span>
        </div>
        <div className="info-box">
          <strong>Trust & Safety</strong>
          <span>Verified profile and address proof help NGOs identify legitimate, reliable partners.</span>
        </div>
      </div>
      <h3>Broadcast surplus meals</h3>
      <form onSubmit={handlePostFood} className="form-grid">
        <input className="input-field" type="text" placeholder="Food type (e.g. Rice & Lentils)" value={foodType} required onChange={(e) => setFoodType(e.target.value)} />
        <input className="input-field" type="number" placeholder="How many people can this feed?" value={quantity} required onChange={(e) => setQuantity(e.target.value)} />
        <button className="primary-btn" type="submit">Publish food offer</button>
      </form>
      <div className="feed-list">
        <h3>NGO feedback</h3>
        {feedbacks.length === 0 ? <p className="muted-text">No feedback yet.</p> : feedbacks.map((item) => (
          <div key={item._id} className="feed-item">
            <div>
              <strong>{item.ngo?.name}</strong>
              <p className="muted-text">{item.comment}</p>
            </div>
            <span className="badge verified">★ {item.rating}/5</span>
          </div>
        ))}
      </div>
    </div>
  );
}