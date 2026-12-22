import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Circular-masked PNG favicon via 2D Canvas (kept in module code to avoid inline scripts for strict CSP)
function applyCircularFavicon() {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.beginPath();
      ctx.arc(32, 32, 32, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 0, 0, 64, 64);
      const link = document.getElementById('dynamic-favicon') as HTMLLinkElement | null;
      if (link) {
        link.type = 'image/png';
        link.href = canvas.toDataURL('image/png');
      }
    };
    img.src = '/profile-icon.jpg';
  } catch {
    // Graceful fallback to SVG favicon
  }
}

applyCircularFavicon();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find root element with id "root"');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
