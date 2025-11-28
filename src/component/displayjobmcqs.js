import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { FaBook, FaCheck, FaTimes, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineContentCopy } from "react-icons/md";

const MCQOptions = React.memo(({ mcqId, options, selectedOption, correctAnswer, onAnswerChange }) => {
  const optionLabels = ["A", "B", "C", "D"];

  return (
    <div className="options-container">
      {options.map((option, index) => {
        const optionLetter = optionLabels[index];
        const isSelected = selectedOption === option;
        const isCorrect = correctAnswer === option;
        const icon = isSelected ? (isCorrect ? <FaCheck /> : <FaTimes />) : null;

        return (
          <div
            key={index}
            className={`form-check option-card ${isSelected ? (isCorrect ? "correct" : "incorrect") : ""}`}
            onClick={() => onAnswerChange(option)}
          >
            <input
              type="radio"
              id={`mcq-${mcqId}-option-${optionLetter}`}
              name={`mcq-${mcqId}`}
              className="form-check-input"
              onChange={() => onAnswerChange(option)}
              style={{
                backgroundColor: isSelected ? (isCorrect ? "#28a745" : "#dc3545") : "",
              }}
            />
            <label
              className="form-check-label"
              htmlFor={`mcq-${mcqId}-option-${optionLetter}`}
              style={{
                color: isSelected ? (isCorrect ? "#28a745" : "#dc3545") : "",
              }}
            >
              <span className="option-letter">{optionLetter}</span>
              {option}
              {icon && <span className="ml-2">{icon}</span>}
            </label>
          </div>
        );
      })}
    </div>
  );
});

function MCQDisplay() {
  const { encodedId, jobyearName } = useParams();
  const globalJobYear = jobyearName;
  const jobyearId = atob(encodedId); 
  const navigate = useNavigate();
  const [globaltotalmcqs, settotalmcqs] = useState("");
  const [mcqs, setMcqs] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [showDate, setShowDate] = useState({});
  const [showPapers, setShowPapers] = useState({});
  const [showDescriptions, setShowDescriptions] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMoreMCQs, setHasMoreMCQs] = useState(true);
  const [globalJob, setGlobalJob] = useState("");
  const [globalpaper, setGlobalpaper] = useState("");
  const [showCopyMsg, setShowCopyMsg] = useState(false);
    const [userPoints, setUserPoints] = useState(0);
      const [answeredQuestions, setAnsweredQuestions] = useState({}); // mcqId: true
  console.log("Job Name:", globalJob); 

  const [loggedInUser, setLoggedInUser] = useState(null);

useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    setLoggedInUser(user);

    // load saved points
    const savedPoints = localStorage.getItem(`points_${user.id}`);
    if (savedPoints) {
      setUserPoints(Number(savedPoints));
    }
  }
}, []);


  const mcqsPerPage = 5;

  const fetchMCQs = useCallback(async (page = 1) => {
    if (isLoading || !hasMoreMCQs) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://test.shahryarinfo.com/api/jobyearmcqs-by-childsubcategory?child_subcategory_id=${jobyearId}&page=${page}&per_page=${mcqsPerPage}`
      );

      if (!response.ok) throw new Error("Failed to fetch MCQs");

      const data = await response.json();

      if (data.data.length > 0) {
        const firstMcq = data.data[0];
        settotalmcqs(data.data.length);

        try {
          const jobNames = JSON.parse(firstMcq.job_names || "[]");
          const papername = JSON.parse(firstMcq.paper_name || "[]");

      setGlobalJob(
  Array.isArray(jobNames) && jobNames.length > 0
    ? jobNames.join(" | ")
    : "OME"
);
  setGlobalpaper(
  Array.isArray(papername) && papername.length > 0
    ? papername.join(" | ")
    : "OME"
);

         
        } catch (err) {
          console.error("Error parsing job names:", err);
        }
      }

      setMcqs(data.data);
      setHasMoreMCQs(data.data.length === mcqsPerPage);
    } catch (error) {
      console.error("Error fetching MCQs:", error);
    } finally {
      setIsLoading(false);
    }
  }, [jobyearId, isLoading, hasMoreMCQs]);

  useEffect(() => {
    setMcqs([]);
    setCurrentPage(1);
    setHasMoreMCQs(true);
  }, [jobyearId]);

  useEffect(() => {
    fetchMCQs(currentPage);
  }, [currentPage, fetchMCQs]);

   
  const [bonusAdded, setBonusAdded] = useState(false);

const handleAnswerChange = (mcqId, selectedOption, correctAnswer) => {
  if (answeredQuestions[mcqId]) return;

  setSelectedAnswers((prev) => ({
    ...prev,
    [mcqId]: selectedOption,
  }));

  let updatedPoints = userPoints;

  if (selectedOption === correctAnswer) {
    updatedPoints += 1; // First-time correct gives point
  } else {
    updatedPoints -= 2;
    if (updatedPoints < 0) updatedPoints = 0;
  }

  setUserPoints(updatedPoints);

  // ✅ Bonus trigger only, do NOT update userPoints inside addPointsToUser
  if (!bonusAdded && updatedPoints >= 10) {
    addPointsToUser(); // just API call / alert
    setBonusAdded(true);
  }

  setAnsweredQuestions((prev) => ({ ...prev, [mcqId]: true }));

  const userData = JSON.parse(localStorage.getItem("user")) || {};
  localStorage.setItem(
    "user",
    JSON.stringify({ ...userData, points: updatedPoints })
  );
};

  const addPointsToUser = async () => {
  try {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData?.email) return;

    const pointsToAdd = 10;

    const response = await fetch("https://test.shahryarinfo.com/api/add-points", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userData.email, points: pointsToAdd }),
    });

    const data = await response.json();
    if (response.ok && data.success) {
      alert(`🎉 ${pointsToAdd} bonus points added!`);
    }
  } catch (error) {
    console.error("Error adding bonus points:", error);
  }
};

  const toggleDescription = (mcqId) =>
    setShowDescriptions((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));

  const toggleDate = (mcqId) =>
    setShowDate((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));

  const togglePapers = (mcqId) =>
    setShowPapers((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));

  const handleNext = () => hasMoreMCQs && setCurrentPage((prev) => prev + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage((prev) => prev - 1);
  const handleGoHome = () => navigate("/papers");
  const handleGoToChildSubcategory = () => navigate("/papers");

  return (
    <div className="col-md-9 bg-light text-dark">
      <style>{`
        .mcq-card {
          transition: border 0.3s ease;
          border: 1px solid transparent;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
        }
        .mcq-card:hover {
          border: 1px solid black;
        }
        .form-check:hover {
          border: 1px solid black;
        }
        .option-card {
          margin-bottom: 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 12px;
          display: flex;
          align-items: center;
          cursor: pointer;
          transition: background-color 0.3s ease;
        }
        .option-card:hover {
          background-color: #f0f8ff;
        }
        .form-check-input {
          margin-right: 12px;
          accent-color: #007bff;
        }
        .option-letter {
          font-weight: bold;
          margin-right: 10px;
          font-size: 1.1rem;
        }
        .options-container {
          padding-left: 0;
        }
            @media (max-width: 768px) {
            .option-card {
        
            padding: 5px;
         
            
          }
            .mcq-card {
             padding: 5px;
            }
            }
      `}</style>

      {/* Header */}
      <div className="p-4 shadow-lg rounded mb-4 bg-light text-dark">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h4 className="mb-1" style={{ fontWeight: "bold" }}>
              {globalpaper} : <span style={{ color: "black" }}>{globalJob}</span>
            </h4>
            <span onClick={handleGoHome} style={{ cursor: "pointer", color: "black" }}>
              
              {globalpaper} &nbsp;»&nbsp;
            </span>
             <span onClick={handleGoHome} style={{ cursor: "pointer", color: "black" }}>
              {globalJob} &nbsp;»&nbsp;
            </span>
            <button
              style={{
                color: "black",
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                marginLeft: "10px",
              }}
              onClick={handleGoToChildSubcategory}
            >
              {globalJobYear}
            </button>
          </div>

           {loggedInUser && (
  <span
    style={{
      fontSize: "16px",
      fontWeight: "bold",
      color: "black",
      padding: "5px 10px",
      marginLeft: "10px"
    }}
  >
    Points: {userPoints}
  </span>
)}


          <span style={{
            fontSize: "18px",
            fontWeight: "bold",
            color: "black",
            padding: "5px 10px",
            backgroundColor: "#f0f0f0",
            borderRadius: "5px",
            display: "inline-block",
            margin: "10px 0"
          }}>
            {globaltotalmcqs}
          </span>

          <button
  className="btn btn-outline-dark d-flex align-items-center gap-2"
  onClick={() => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl);
    setShowCopyMsg(true);
    setTimeout(() => setShowCopyMsg(false), 3000); // hide after 3s
  }}
  
>
  <MdOutlineContentCopy /> 
</button>

{showCopyMsg && (
  <div style={{
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: '#000',
    color: '#fff',
    padding: '10px 20px',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
    zIndex: 9999,
    width: '250px',
    textAlign: 'center'
  }}>
    🔗 Link copied to clipboard!
  </div>
)}
            
        </div>
      </div>

      {/* MCQs */}
            <div
  style={{
    maxHeight: "120vh",
    overflowY: "auto",
    paddingRight: "10px",
    ...(isLoading ? {} : {
      maskImage: "linear-gradient(to bottom, black 90%, transparent)",
      WebkitMaskImage: "linear-gradient(to bottom, black 90%, transparent)"
    })
  }}
>
        {isLoading && currentPage === 1 ? (
          <div className="text-center">Loading...</div>
        ) : mcqs.length === 0 ? (
          <p className="text-center">No MCQs available</p>
        ) : (
          <div className="row">
            {mcqs.map((mcq) => {
              const formattedDate = new Date(mcq.updated_at).toLocaleDateString("en-GB");
              const parsedJobYears = mcq.jobyear_names ? JSON.parse(mcq.jobyear_names) : [];

              return (
                <div key={mcq.id} className="col-md-12 mb-4">
                  <div className="card shadow-sm mcq-card bg-light text-dark">
                    <div className="card-body">
                      <h5 className="card-title">{mcq.question}</h5>

                      <MCQOptions
                        mcqId={mcq.id}
                        options={[mcq.option1, mcq.option2, mcq.option3, mcq.option4]}
                        selectedOption={selectedAnswers[mcq.id]}
                        correctAnswer={mcq.correct_answer}
                        onAnswerChange={(option) => handleAnswerChange(mcq.id, option, mcq.correct_answer)}
                      />

                      {selectedAnswers[mcq.id] && (
                        <>
                          <div className="mt-3 d-flex justify-content-between align-items-center">
                            <p className="text-muted mb-0">
                              Correct Answer: <strong>{mcq.correct_answer}</strong>
                            </p>

                            <div className="d-flex align-items-center" style={{ gap: "10px" }}>
                            

                              <button onClick={() => toggleDate(mcq.id)} title="Show Date" style={buttonStyle}>
                                <FaCalendarAlt />
                              </button>

                              <button
                                onClick={() => togglePapers(mcq.id)}
                                title={`Total Papers: ${JSON.parse(mcq.job_years_ids).length}`}
                                style={buttonStyle}
                              >
                                ({JSON.parse(mcq.job_years_ids).length})
                              </button>

                              <button onClick={() => toggleDescription(mcq.id)} title="View Description" style={buttonStyle}>
                                <FaBook />
                              </button>
                            </div>
                          </div>
  {showDate[mcq.id] && (
                                <span className="text-muted small">
                                  Last Updated: {formattedDate}
                                </span>
                              )}
                          {showDescriptions[mcq.id] && (
                            <div className="mt-2">
                              <p className="small text-muted">
                                <strong>Description:</strong> {mcq.description}
                              </p>
                            </div>
                          )}

                          {showPapers[mcq.id] && (
                            <div className="mt-2">
                              <ul className="small text-muted" style={{ paddingLeft: "16px" }}>
                                {parsedJobYears.length > 0
                                  ? parsedJobYears.map((name, index) => <li key={index}>{name}</li>)
                                  : <li>No Papers</li>}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

  
    </div>
  );
}

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "6px",
  border: "1px solid black",
  borderRadius: "5px",
  backgroundColor: "transparent",
  color: "black",
  cursor: "pointer",
};

export default MCQDisplay;
