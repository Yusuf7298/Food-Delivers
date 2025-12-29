import React from "react";
import "./Footer.css";
import { assets } from "../../assets/frontend_assets/assets";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" id="footer" aria-label="Site footer">
      <div className="footer-content">
        <div className="footer-content-left">
          <h2 className="footer-brand">Family Food</h2>
          <p className="footer-tagline">
            Delicious meals delivered fresh to your door. Taste the comfort.
          </p>
          <div className="footer-social-icons" aria-label="Social links">
            <a href="#" aria-label="Visit our Facebook">
              <img src={assets.facebook_icon} alt="Facebook" />
            </a>
            <a href="#" aria-label="Visit our Twitter">
              <img src={assets.twitter_icon} alt="Twitter" />
            </a>
            <a href="#" aria-label="Visit our LinkedIn">
              <img src={assets.linkedin_icon} alt="LinkedIn" />
            </a>
          </div>
        </div>

        <nav className="footer-content-center" aria-label="Footer navigation">
          <h2>Company</h2>
          <ul>
            <li><a href="#">Home</a></li>
            <li><a href="#">About us</a></li>
            <li><a href="#">Delivery</a></li>
            <li><a href="#">Privacy Policy</a></li>
          </ul>
        </nav>

        <div className="footer-content-right">
          <h2>Get in touch</h2>
          <ul>
            <li>123 Wachemo, Family Food, Ethiopia</li>
            <li><a href="mailto:anshakedija94@gmail.com">anshakedija94@gmail.com</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-divider" />

      <p className="footer-copyright">
        © {currentYear} Family Food — All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
