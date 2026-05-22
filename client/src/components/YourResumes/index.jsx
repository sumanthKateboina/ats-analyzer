import { useState } from "react";
import { API_BASE_URL } from "../../config";
import "./index.css";

const YourResumes = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError("");

    try {
      // STEP 1: Upload PDF
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const token = localStorage.getItem("token");

      const uploadResponse = await fetch(`${API_BASE_URL}/resume/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadData.error || "Upload failed");
      }

      // STEP 2: Analyze Resume
      const rawData = {
        resumeText: uploadData.text,
        jobDescription:
          "Junior Full Stack Developer. We are looking for a motivated entry-level Full Stack Developer to join our engineering team. You will work on building and maintaining web applications using modern technologies. Requirements: Bachelor's degree in Computer Science or related field. Proficiency in HTML, CSS, JavaScript, and React. Experience with Node.js, Express, and REST APIs. Familiarity with MongoDB or any NoSQL database. Understanding of Git and version control. Strong problem-solving skills and attention to detail. Good communication and teamwork abilities. Nice to Have: Experience with TypeScript, Redux, or Next.js. Exposure to cloud platforms like AWS or Azure. Knowledge of CI/CD pipelines and Docker. Responsibilities: Develop and maintain responsive web applications. Build RESTful APIs and integrate with frontend components. Write clean, maintainable, and well-documented code. Collaborate with designers, product managers, and senior developers. Participate in code reviews and contribute to team best practices. Debug and resolve technical issues across the full stack.",
      };

      const analyzeResponse = await fetch(`${API_BASE_URL}/resume/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(rawData),
      });

      const analyzeData = await analyzeResponse.json();

      if (!analyzeResponse.ok) {
        throw new Error(analyzeData.error || "Analysis failed");
      }

      setAnalysisResult(analyzeData);
      setShowModal(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-container">
      <h2>Upload Your Resume</h2>
      <input type="file" accept=".pdf" onChange={handleFileChange} />
      <button onClick={handleUploadAndAnalyze} disabled={loading || !selectedFile}>
        {loading ? "Analyzing..." : "Upload & Analyze"}
      </button>

      {error && <p className="error-text">{error}</p>}
      
      {analysisResult && (
        <button onClick={() => setShowModal(true)} className="view-report-btn">
          View Report
        </button>
      )}

      {showModal && analysisResult?.success && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>ATS Resume Analysis Report</h2>
            <div className="score-container">
              <h3>ATS Score: {analysisResult.atsScore}%</h3>
            </div>
            
            {(() => {
              const report =
                analysisResult.suggestions?.analysis ??
                analysisResult.suggestions ??
                analysisResult;

              return (
                <div className="report-content">
                  {report.error ? (
                    <div className="report-section error-section">
                      <h4 className="error-title">AI Analysis Error</h4>
                      <p className="error-message">{report.error}</p>
                      {report.details && (
                        <pre className="error-details">{report.details}</pre>
                      )}
                      <p className="error-instruction-tip">
                        Tip: Please ensure that a valid <strong>GEMINI_API_KEY</strong> is set in the server's <code>.env</code> file, then restart the server.
                      </p>
                    </div>
                  ) : (
                    <>
                      {report.missingSkills && (
                        <div className="report-section">
                          <h4>Missing Skills</h4>
                          <ul>
                            {report.missingSkills.map((skill, i) => (
                              <li key={i}>{skill}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {report.optimizationTips && (
                        <div className="report-section">
                          <h4>Optimization Tips</h4>
                          <ul>
                            {report.optimizationTips.map((tip, i) => (
                              <li key={i}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {report.improvedBullets && (
                        <div className="report-section">
                          <h4>Improved Bullets</h4>
                          <ul>
                            {report.improvedBullets.map((bullet, i) => (
                              <li key={i}>{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}
            
            <button onClick={() => setShowModal(false)} className="close-modal-btn">
              Close Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default YourResumes;
