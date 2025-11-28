import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { FaCheck, FaTimes, FaBook, FaCalendarAlt } from 'react-icons/fa';

function SearchResults() {
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search).get('q');

  const [results, setResults] = useState({
    mcqs: [],
    categories: [],
    subcategories: [],
    child_subcategories: [],
    jobs: [],
    papers: [],
    job_years: [],
  });
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [showDescriptions, setShowDescriptions] = useState({});
  const [showDate, setShowDate] = useState({});
  const [loading, setLoading] = useState(true);
  const [showPapers, setShowPapers] = useState({});

    const { country } = useParams(); 
     console.log("get cou ss search 11ntry" ,country);

  const removeEmojis = (text) =>
    text?.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|[\uD83C-\uDBFF\uDC00-\uDFFF]|[\uFE00-\uFE0F]|\u24C2|\uD83D[\uDC00-\uDE4F\uDE80-\uDEF6])/g, "");

  const slugify = (text) =>
    removeEmojis(text)
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');

  useEffect(() => {
    const fetchResults = async () => {
      try {
      
 const res = await fetch(`https://test.shahryarinfo.com/api/globalsearch?q=${encodeURIComponent(query)}&country=${country}`);

        const json = await res.json();
        if (json.status) {
          setResults(json.data || {});
        } else {
          setResults({});
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (query) fetchResults();
  }, [query]);

  const handleAnswerChange = (mcqId, option, correct) => {
    setSelectedAnswers((prev) => ({ ...prev, [mcqId]: option }));
    setCorrectAnswers((prev) => ({ ...prev, [mcqId]: correct }));
  };

  const toggleDescription = (mcqId) =>
    setShowDescriptions((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));


  const handleRedirect = (type, id) => {
    navigate(`/${country}/${type}/${id}`);
  };
  const toggleDate = (mcqId) =>
    setShowDate((prev) => ({ ...prev, [mcqId]: !prev[mcqId] }));

  const handleSubcategoryClick = (subcategoryId, subcategoryName) => {
    const encodedId = btoa(subcategoryId.toString());
    navigate(`/${country}/child-subcategory/${encodedId}/${subcategoryName}`);
  };

  const togglePapers = (mcqId) => {
    setShowPapers((prev) => ({
      ...prev,
      [mcqId]: !prev[mcqId],
    }));
  };
  const handlejobsClick = (jobId, jobName) => {
    const encodedId = btoa(jobId.toString());
    const safeName = slugify(jobName);
    navigate(`/${country}/job/${encodedId}/${safeName}`, {
      state: { jobId, jobName },
    });
  };

  const handlejobyearClick = (jobId, jobName) => {
    const encodedId = btoa(jobId.toString());
    const safeName = slugify(jobName);
    navigate(`/${country}/displayjobmcqs/${encodedId}/${safeName}`, {
      state: { jobId, jobName },
    });
  };

  const handlemcqsClick = (jobId, jobName) => {
    const encodedId = btoa(jobId.toString());
    const safeName = slugify(jobName);
    navigate(`/${country}/displaycatemcqs/${encodedId}/${safeName}`, {
      state: { jobId, jobName },
    });
  };

  return (
    <div className="container py-4">
      <style>{`
        .card-box {
          transition: all 0.3s ease-in-out;
          border: 1px solid #dee2e6;
          padding: 12px;
          border-radius: 6px;
          cursor: pointer;
        }
        .card-box:hover {
          background-color: #e9ecef;
          transform: translateY(-2px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .option-card {
          padding: 12px;
          border: 1px solid #ccc;
          border-radius: 6px;
          margin-bottom: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
        }
        .option-card:hover {
          background-color: #f0f8ff;
        }
        .correct {
          border-color: #28a745 !important;
          color: #28a745;
        }
        .incorrect {
          border-color: #dc3545 !important;
          color: #dc3545;
        }
        .option-letter {
          font-weight: bold;
          margin-right: 10px;
        }
           .show-style{
             margin-buttom:10px;
            padding:10px;
           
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

    
      {loading && <p>Loading...</p>}

      {!loading && (
        <div className="mb-5">
          {[{
            key: 'categories', label: 'Categories', handler: (id, name) => handleRedirect("category", id)
          }, {
            key: 'subcategories', label: 'Subcategories', handler: (id, name) => handleSubcategoryClick(id, name)
          }, {
            key: 'child_subcategories', label: 'Child Subcategories', handler: (id, name) => handlemcqsClick(id, name)
          }, {
            key: 'jobs', label: 'Jobs', handler: (id, name) => handlejobsClick(id, name)
          }, {
            key: 'papers', label: 'Papers', handler: (id, name) => handleRedirect("paper", id)
          }, {
            key: 'job_years', label: 'Job Years', handler: (id, name) => handlejobyearClick(id, name)
          }].map(({ key, label, handler }) =>
            results[key]?.length > 0 && (
              <div className="mb-4" key={key}>
                <h5 className="mb-3">{label}</h5>
                <div className="row g-3">
                  {results[key].map((item) => (
                    <div key={item.id} className="col-md-4">
                      <div
                        className="card-box bg-light text-dark"
                        onClick={() => handler(item.id, item.name)}
                      >
                        <h6 className="mb-0">{item.name}</h6>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {!loading && results.mcqs?.length > 0 && (
        <div className="row">
       
          {results.mcqs.map((mcq) => {
            const options = [mcq.option1, mcq.option2, mcq.option3, mcq.option4];
            const selected = selectedAnswers[mcq.id];
            const correct = mcq.correct_answer;
            const formattedDate = new Date(mcq.updated_at).toLocaleDateString("en-GB");

            console.log("date ", formattedDate);

            return (
              <div key={mcq.id} className="col-md-8 mb-4">
                <div className="card-body border p-3 shadow-sm">
                  <h5>{mcq.question}</h5>
                  <div className="options-container">
                    {options.map((opt, idx) => {
                      const isSelected = selected === opt;
                      const isCorrect = correct === opt;
                      return (
                        <div
                          key={idx}
                          className={`option-card ${isSelected ? (isCorrect ? 'correct' : 'incorrect') : ''}`}
                          onClick={() => handleAnswerChange(mcq.id, opt, correct)}
                        >
                          <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                          {opt}
                          {isSelected && (
                            <span className="ms-2">
                              {isCorrect ? <FaCheck /> : <FaTimes />}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {selected && (
                  <div className="mt-3 d-flex justify-content-between align-items-center">
                  <p className="mb-0">
                    <strong>Correct Answer:</strong> {mcq.correct_answer}
                  </p>
                
                  <div className="d-flex align-items-center gap-3">
                    {/* Show date if toggled */}
                  
                
                    {/* Action buttons */}
                    <button
                      onClick={() => toggleDate(mcq.id)}
                      className="btn btn-outline-secondary btn-sm"
                      title="Show Date"
                    >
                      <FaCalendarAlt />
                    </button>
                    <button
  onClick={() => togglePapers(mcq.id)}
  title={
    "Total Papers: " +
    (Array.isArray(mcq.job_years_names) ? mcq.job_years_names.join(", ") : "No Papers")
  }
  style={{
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px",
    border: "1px solid black",
    borderRadius: "5px",
    backgroundColor: "transparent",
    color: "black",
    cursor: "pointer",
  }}
>
  (
    {Array.isArray(mcq.job_years_ids)
      ? mcq.job_years_ids.length
      : (() => {
          try {
            return JSON.parse(mcq.job_years_ids || "[]").length;
          } catch {
            return 0;
          }
        })()
    }
  )
</button>

                    <button
                      onClick={() => toggleDescription(mcq.id)}
                      className="btn btn-outline-secondary btn-sm"
                      title="Show Description"
                    >
                      <FaBook />
                    </button>
                  </div>
                </div>
                
                  )}

                    {showDate[mcq.id] && (
                      <span className="text-muted small">
                        Last Updated: {formattedDate}
                      </span>
                    )}

                  {showDescriptions[mcq.id] && mcq.description && (
                    <p className="mt-2 text-muted">
                      <strong>Description:</strong> {mcq.description}
                    </p>
                  )}

                  
{showPapers[mcq.id] && (
  <div className="mt-2">
    {console.log("Job Year Names for MCQ ID", mcq.id, ":", mcq.job_years_names)}

    <ul className="small text-muted" style={{ paddingLeft: "16px" }}>
      {mcq.job_years_names && mcq.job_years_names.length > 0 ? (
        mcq.job_years_names.map((name, index) => (
          <li key={index}>{name}</li>
        ))
      ) : (
        <li>No Papers</li>
      )}
    </ul>
  </div>
)}

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SearchResults;
