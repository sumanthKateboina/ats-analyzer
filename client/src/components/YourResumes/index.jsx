import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { clearStoredToken, getStoredToken, parseJsonResponse } from "../../utils/api";
import "./index.css";

const YourResumes = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0] || null);
    setAnalysisResult(null);
    setShowModal(false);
    setError("");
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) return;
    if (!jobDescription.trim()) {
      setError("Please enter a target job description.");
      return;
    }

    const token = getStoredToken();
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // STEP 1: Upload PDF
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const uploadResponse = await fetch(`${API_BASE_URL}/resume/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const uploadData = await parseJsonResponse(uploadResponse, "Upload failed");

      // STEP 2: Analyze Resume
      const rawData = {
        resumeText: uploadData.text,
        jobDescription: jobDescription.trim(),
      };

      const analyzeResponse = await fetch(`${API_BASE_URL}/resume/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(rawData),
      });

      const analyzeData = await parseJsonResponse(analyzeResponse, "Analysis failed");

      setAnalysisResult(analyzeData);
      setShowModal(true);
    } catch (err) {
      if (err.status === 401) {
        clearStoredToken();
        navigate("/login");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-container">
      <h2>Upload Your Resume</h2>
      <input type="file" accept=".pdf" onChange={handleFileChange} />
      <div className="jd-field">
        <label htmlFor="job-description">Target Job Description</label>
        <textarea
          id="job-description"
          className="jd-textarea"
          placeholder="Paste the target job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={6}
        />
      </div>
      <button
        onClick={handleUploadAndAnalyze}
        disabled={loading || !selectedFile || !jobDescription.trim()}
      >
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
              const rawSuggestions = analysisResult.suggestions;
              const report =
                typeof rawSuggestions?.analysis === "object" && rawSuggestions.analysis !== null
                  ? rawSuggestions.analysis
                  : rawSuggestions ?? analysisResult;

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
                      {Array.isArray(report.missingSkills) && (
                        <div className="report-section">
                          <h4>Missing Skills</h4>
                          <ul>
                            {report.missingSkills.map((skill, i) => (
                              <li key={i}>{skill}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(report.optimizationTips) && (
                        <div className="report-section">
                          <h4>Optimization Tips</h4>
                          <ul>
                            {report.optimizationTips.map((tip, i) => (
                              <li key={i}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(report.improvedBullets) && (
                        <div className="report-section">
                          <h4>Improved Bullets</h4>
                          <ul>
                            {report.improvedBullets.map((bullet, i) => (
                              <li key={i}>{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {typeof report.analysis === "string" && (
                        <div className="report-section">
                          <h4>AI Analysis</h4>
                          <p className="analysis-fallback-text">{report.analysis}</p>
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
