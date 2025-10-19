import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      {/* Bottom */}
      <div className="footer-bottom">
        <p>Copyright © 2025 Summaraid Inc. All Rights Reserved</p>
        <div className="footer-bottom-links">
          <a href="/terms">Terms</a>
          <span>•</span>
          <a href="/privacy">Privacy</a>
          <span>•</span>
          <a href="/cookies">Cookie Policy</a>
          <span>•</span>
          <a href="/consent">Consent Preferences</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
