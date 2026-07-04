import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      login(res.data);
      navigate(res.data.role === 'restaurant' ? '/restaurant' : '/ngo');
    } catch (err) {
      alert(err.response?.data?.msg || 'Authentication failure');
    }
  };

  return (
    <div className="auth-card">
      <h2>Welcome back to FoodBridge</h2>
      <p className="muted-text">Sign in to connect surplus food with nearby partners.</p>
      <form onSubmit={handleLogin} className="form-grid">
        <input className="input-field" type="email" placeholder="Email address" required onChange={(e) => setEmail(e.target.value)} />
        <input className="input-field" type="password" placeholder="Password" required onChange={(e) => setPassword(e.target.value)} />
        <button className="primary-btn" type="submit">Secure login</button>
      </form>
      <p style={{ marginTop: '12px' }}>
        <Link to="/forgot-password" className="muted-text">Forgot password?</Link>
      </p>
    </div>
  );
}