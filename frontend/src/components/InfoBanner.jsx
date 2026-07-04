import React from 'react';

export default function InfoBanner({ title, text }) {
  return (
    <div className="info-box">
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}
