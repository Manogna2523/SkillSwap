
import { Link } from "react-router-dom";
import "../App.css";

function Home() {
  return (
    <div className="home-container">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register" className="nav-register">
            Sign Up
          </Link>
        </div>
      </nav>

      <section className="hero">
        <h1>Share Your Skills, Learn Something New!</h1>
        <p>
          Connect with people, exchange knowledge, and grow together.
          Teach what you know and learn what you love.
        </p>

        <div className="hero-buttons">
          <Link to="/register" className="primary-btn">Get Started</Link>
          <Link to="/login" className="secondary-btn">Login</Link>
        </div>
      </section>

      <section className="features">
        <h2>How SkillSwap Works</h2>

        <div className="feature-cards">
          <div className="feature-card">
            <h3>Teach Skills</h3>
            <p>Share your knowledge and help others learn.</p>
          </div>

          <div className="feature-card">
            <h3>Learn Skills</h3>
            <p>Discover new skills from other talented people.</p>
          </div>

          <div className="feature-card">
            <h3>Connect</h3>
            <p>Find learning partners and exchange skills.</p>
          </div>
        </div>
      </section>

      <footer>
        <p>© 2026 SkillSwap. Learn Together, Grow Together.</p>
      </footer>
    </div>
  );
}

export default Home;
