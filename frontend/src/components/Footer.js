export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-logo">Bharat Darpan</div>
        <a href="#top" className="btn-ghost">
          BACK TO TOP ↑
        </a>
      </div>

      <div className="footer-middle">
        <div className="footer-box">
          <h3>Subscribe to the Newsletter</h3>
          <p>
            Sign up for exciting travel news, learn more about our upcoming packages and
            get great travel ideas.
          </p>
          <button className="btn-primary" type="button">
            SUBSCRIBE NEWSLETTER →
          </button>
        </div>

        <div className="footer-box">
          <a href="/about">ABOUT US</a>
          <a href="/contact">CONTACT US</a>
          <a href="/places">WHERE TO GO</a>
          <a href="/guides">BECOME A GUIDE</a>
        </div>

        <div className="footer-box">
          <h3>Follow us</h3>
          <p>
            Stay connected for updates, travel stories and offers from across Incredible
            India.
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <div>FAQs · Terms · Privacy · Cookies</div>
        <div>Copyright © 2026 Bharat Darpan. All Rights Reserved.</div>
      </div>
    </footer>
  );
}
