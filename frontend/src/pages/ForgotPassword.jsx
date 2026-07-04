import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');

  const requestOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
      setMessage(res.data.msg);
      setStep(2);
    } catch (err) {
      setMessage(err.response?.data?.msg || 'Unable to send OTP');
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/reset-password', { email, otp, newPassword });
      setMessage(res.data.msg);
      setStep(3);
    } catch (err) {
      setMessage(err.response?.data?.msg || 'Reset failed');
    }
  };

  return (
    <div className="auth-card">
      <h2>Reset your password</h2>
      <p className="muted-text">Enter your email to receive an OTP, then create a new password.</p>
      {message && <p className="muted-text" style={{ marginBottom: '12px' }}>{message}</p>}
      {step === 1 && (
        <form onSubmit={requestOtp} className="form-grid">
          <input className="input-field" type="email" placeholder="Registered email" required onChange={(e) => setEmail(e.target.value)} />
          <button className="primary-btn" type="submit">Send OTP</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={resetPassword} className="form-grid">
          <input className="input-field" type="text" placeholder="Enter 6-digit OTP" required onChange={(e) => setOtp(e.target.value)} />
          <input className="input-field" type="password" placeholder="New password" required onChange={(e) => setNewPassword(e.target.value)} />
          <button className="primary-btn" type="submit">Change password</button>
        </form>
      )}
      {step === 3 && (
        <Link to="/" className="primary-btn" style={{ display: 'inline-block', textAlign: 'center', textDecoration: 'none' }}>Back to login</Link>
      )}
    </div>
  );
}
