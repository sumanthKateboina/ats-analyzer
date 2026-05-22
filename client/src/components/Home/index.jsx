import { Link } from "react-router-dom";
import "./index.css";

const Home = () => {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Is your resume passing the ATS test?</h1>
        <p>
          Over 90% of large companies use Applicant Tracking Systems. 
          Upload your resume, see your score, and get AI-powered suggestions to improve your chances.
        </p>
        <Link to="/register" className="cta-button">Get Started for Free</Link>
      </div>
      
      <div className="features-section">
        <div className="feature-card">
          <h3>Upload PDF</h3>
          <p>We extract text seamlessly using advanced PDF parsing technology.</p>
        </div>
        <div className="feature-card">
          <h3>ATS Scoring</h3>
          <p>See exactly how well your resume matches target job descriptions.</p>
        </div>
        <div className="feature-card">
          <h3>AI Analysis</h3>
          <p>Google Gemini analyzes your resume to find missing skills and rewrite weak bullets.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
