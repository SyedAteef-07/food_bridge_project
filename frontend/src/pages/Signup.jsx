import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const toBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
});

export default function Signup() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'restaurant', location: '', description: '', phone: '', website: '', profileImage: '', addressProof: '' });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleFile = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const base64 = await toBase64(file);
    setFormData({ ...formData, [field]: base64 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', formData);
      login(res.data);
      navigate(res.data.role === 'restaurant' ? '/restaurant' : '/ngo');
    } catch (err) {
      alert(err.response?.data?.msg || 'Signup failure');
    }
  };

  return (
    <div className="auth-card">
      <h2>Create your FoodBridge account</h2>
      <p className="muted-text">Register as a restaurant or NGO and upload proof of identity and address for trusted matching.</p>
      <form onSubmit={handleSubmit} className="form-grid">
        <input className="input-field" type="text" placeholder="Organization or restaurant name" required onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
        <input className="input-field" type="email" placeholder="Email address" required onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
        <input className="input-field" type="password" placeholder="Password" required onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
        <input className="input-field" type="text" placeholder="Full physical address" required onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
        <input className="input-field" type="text" placeholder="Short description" onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        <input className="input-field" type="tel" placeholder="Phone number" onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
        <input className="input-field" type="url" placeholder="Website" onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
        <label className="upload-label">Profile photo
          <input type="file" accept="image/*" onChange={(e) => handleFile(e, 'profileImage')} />
        </label>
        <label className="upload-label">Address proof (utility bill / registration document)
          <input type="file" accept="image/*" onChange={(e) => handleFile(e, 'addressProof')} />
        </label>
        <select className="select-field" onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
          <option value="restaurant">Restaurant (supply partner)</option>
          <option value="ngo">NGO (demand partner)</option>
        </select>
        <button className="primary-btn" type="submit">Register account</button>
      </form>
    </div>
  );
}