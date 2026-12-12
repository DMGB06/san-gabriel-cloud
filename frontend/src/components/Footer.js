import React from 'react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-info">
          <p className="footer-text">Centro de Salud San Gabriel</p>
          <p className="footer-subtitle">Prototipo académico con datos ficticios</p>
        </div>
        <a href="https://github.com/saifsanadi26/Hospital-Managemet-and-Appointment-Booking"
          className="social-link github">Proyecto original de Saif Sanadi · MIT</a>
      </div>
    </footer>
  );
}
