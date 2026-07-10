import { Link } from "react-router";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-logo">
          <h2>Mywoods</h2>
          <p>
            Quiet cabins, treehouses, and cottages tucked into the forest —
            built for slow mornings and starlit nights.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/woods">Woods</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <p>dhairynath1974@gmail.com</p>
          <p>+91 8303322732</p>
          <p>Lucknow, Uttar Pradesh, India</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Mywoods. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
