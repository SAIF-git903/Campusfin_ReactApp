import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { FaBook, FaCheck, FaTimes } from "react-icons/fa";
import { FaFilter,FaCalendarAlt } from "react-icons/fa"; 

// MCQ Options Component
const MCQOptions = React.memo(({ mcqId, options, selectedOption, correctAnswer, onAnswerChange, darkMode }) => {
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
          className="form-check option-card"
          key={index}
          onClick={() => onAnswerChange(option)} 
          style={{ cursor: "pointer", userSelect: "none" }}
        >
          <input
            type="radio"
            id={`mcq-${mcqId}-option-${optionLetter}`}
            name={`mcq-${mcqId}`}
            className="form-check-input"
            onChange={(e) => { 
              e.stopPropagation();  
              onAnswerChange(option);
            }}
            checked={isSelected}
            style={{
              backgroundColor: isSelected ? (isCorrect ? "#28a745" : "#dc3545") : "",
            }}
          />
          <label
            className="form-check-label"
            htmlFor={`mcq-${mcqId}-option-${optionLetter}`}
            onClick={(e) => e.stopPropagation()} 
            style={{
              color: isSelected ? (isCorrect ? "#28a745" : "#dc3545") : "",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            <span className="option-letter">{optionLetter}</span>
            {option}
            {icon && (
              <span
                className="ml-2"
                style={{ color: isCorrect ? "#28a745" : "#dc3545" }}
              >
                {icon}
              </span>
            )}
          </label>
        </div>

        );
      })}
    </div>
  );
});

function MCQDisplay() {
  const { childSubcategoryId } = useParams();
  const [showDropdowns, setShowDropdowns] = useState(false);
  const [mcqs, setMcqs] = useState({ data: [], total: 0 });
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [darkMode, setDarkMode] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState([]);     
    const [subcategories, setSubcategories] = useState([]);   
    const [childcategories, setchildcategories] = useState([]);   // State for categories
  const [selectedCategory, setSelectedCategory] = useState("all");  // Selected category
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
   const [selectedchildcategory, setSelectedchildcategory] = useState("all");
   const [papers, setPapers] = useState([]);
const [jobs, setJobs] = useState([]);
const [jobyears, setJobyears] = useState([]);
 const [showDate, setShowDate] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
 
  const [showPapers, setShowPapers] = useState({});
  const [bonusAdded, setBonusAdded] = useState(false);
// Add new states for selected paper, job, and jobyear
const [selectedPaper, setSelectedPaper] = useState("all");
const [selectedJob, setSelectedJob] = useState("all");
const [selectedJobyear, setSelectedJobyear] = useState("all");
    const [answeredQuestions, setAnsweredQuestions] = useState({}); // mcqId: true
      const [userPoints, setUserPoints] = useState(0);
  const mcqsPerPage = 10;

  // Calculate total pages
  const totalPages = Math.ceil(mcqs.total / mcqsPerPage);
  
 const { country } = useParams(); // ✅ yahan se "pak" ya "indea" milega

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


  
 const fetchMCQs = useCallback(
  async (
     page = 1,
    category = "all",
    subcategory = "all",
    childcategory = "all",
    paper = "all",
    job = "all",
    jobyear = "all"
  ) => {
    setIsLoading(true);

    try {
      // Add filters to query string
      const categoryQuery = category !== "all" ? `&category=${category}` : "";
      const subcategoryQuery = subcategory !== "all" ? `&subcategory=${subcategory}` : "";
      const childcategoryQuery = childcategory !== "all" ? `&childcategory=${childcategory}` : "";
      const paperQuery = paper !== "all" ? `&paper=${paper}` : "";
      const jobQuery = job !== "all" ? `&job=${job}` : "";
      const jobyearQuery = jobyear !== "all" ? `&jobyear=${jobyear}` : "";
      const countryQuery = country ? `&country=${country}` : "";


      console.log("paper Result:",jobyearQuery);

      // Log constructed queries
     

      // Fetch MCQs
       const response = await fetch(
        
`https://test.shahryarinfo.com/api/mcqswel?page=${page}&per_page=${mcqsPerPage}${categoryQuery}${subcategoryQuery}${childcategoryQuery}${paperQuery}${jobQuery}${jobyearQuery}${countryQuery}`

      );

      

      if (!response.ok) throw new Error("Failed to fetch MCQs");

      const result = await response.json();

      // Log full response
      console.log("Fetched Result:", result);

      // Unique categories
      const uniqueCategories = result.categories?.reduce((acc, cat) => {
        if (!acc.find(c => c.id === cat.id)) acc.push(cat);
        return acc;
      }, []) || [];

      // Unique subcategories
      const uniqueSubcategories = result.subcategories?.reduce((acc, subcat) => {
        if (!acc.find(sc => sc.id === subcat.id)) acc.push(subcat);
        return acc;
      }, []) || [];

      // Unique childcategories
      const uniqueChildcategories = result.child_subcategories?.reduce((acc, childcat) => {
        if (!acc.find(cc => cc.id === childcat.id)) acc.push(childcat);
        return acc;
      }, []) || [];

        const uniquePapers = result.papers?.reduce((acc, p) => {
        if (!acc.find(x => x.id === p.id)) acc.push(p);
        return acc;
      }, []) || [];

      const uniqueJobs = result.jobs?.reduce((acc, j) => {
        if (!acc.find(x => x.id === j.id)) acc.push(j);
        return acc;
      }, []) || [];

      const uniqueJobyears = result.job_years?.reduce((acc, jy) => {
        if (!acc.find(x => x.id === jy.id)) acc.push(jy);
        return acc;
      }, []) || [];

      // Log unique values
      console.log("Unique Categories:", uniqueCategories);
      console.log("Unique Subcategories:", uniqueSubcategories);
      console.log("Unique Childcategories:", uniqueChildcategories);

       setCategories(uniqueCategories);
      setSubcategories(uniqueSubcategories);
      setchildcategories(uniqueChildcategories);
      setPapers(uniquePapers);
      setJobs(uniqueJobs);
      setJobyears(uniqueJobyears);
      setMcqs(result);

    } catch (error) {
      console.error("Error fetching MCQs:", error.message);
      setMcqs({ data: [], total: 0 });
      setCategories([]);
      setSubcategories([]);
      setchildcategories([]);
      setPapers([]);
      setJobs([]);
      setJobyears([]);
    } finally {
      setIsLoading(false);
    }
  },
  [mcqsPerPage]
);



  

  // Fetch MCQs when page or category changes
useEffect(() => {
  setSelectedAnswers({});
  setShowDescriptions({});
  setCurrentPage(1);
  fetchMCQs(
    1,
    selectedCategory,
    selectedSubcategory,
    selectedchildcategory,
    selectedPaper,
    selectedJob,
    selectedJobyear
  );
}, [selectedCategory, selectedSubcategory, selectedchildcategory, selectedPaper, selectedJob, selectedJobyear, fetchMCQs]);

useEffect(() => {
  fetchMCQs(
    currentPage,
    selectedCategory,
    selectedSubcategory,
    selectedchildcategory,
    selectedPaper,
    selectedJob,
    selectedJobyear
  );
}, [currentPage, selectedCategory, selectedSubcategory, selectedchildcategory, selectedPaper, selectedJob, selectedJobyear, fetchMCQs]);

// ✅ Handle category change
const handleCategoryChange = (e) => {
  setSelectedCategory(e.target.value);
  setSelectedSubcategory("all"); // Reset subcategory
  setCurrentPage(1);
};

// ✅ Handle subcategory change
const handleSubcategoryChange = (e) => {
  setSelectedSubcategory(e.target.value);
  setCurrentPage(1);
};
const generatePageNumbers = (current, total) => {
  const pages = [];

  if (total <= 5) {
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
  } else {
    pages.push(1); // first page

    if (current > 3) {
      pages.push("...");
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (current < total - 2) {
      pages.push("...");
    }

    pages.push(total); 
  }

  return pages;
};



const handlechildcategoryChange = (e) => {
  setSelectedchildcategory(e.target.value);
  setCurrentPage(1);
};

const handlePaperChange = (e) => {
  setSelectedPaper(e.target.value);
  setCurrentPage(1);
};
  const toggleDate = (mcqId) => {
    setShowDate((prev) => ({
      ...prev,
      [mcqId]: !prev[mcqId],
    }));
  };

const handleJobChange = (e) => {
  setSelectedJob(e.target.value);
  setCurrentPage(1);
};

const handleJobyearChange = (e) => {
  setSelectedJobyear(e.target.value);
  setCurrentPage(1);
};




 const handleAnswerChange = (mcqId, selectedOption, correctAnswer) => {
  if (answeredQuestions[mcqId]) return;

  setSelectedAnswers((prev) => ({
    ...prev,
    [mcqId]: selectedOption,
  }));

  let updatedPoints = userPoints;



console.log('points',correctAnswer )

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

const handlePageClick = (page) => {
  if (page >= 1 && page <= totalPages) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" }); // optional
  }
};



   const togglePapers = (mcqId) => {
    setShowPapers((prev) => ({
      ...prev,
      [mcqId]: !prev[mcqId],
    }));
  };
  const toggleDescription = (mcqId) => {
    setShowDescriptions((prev) => ({
      ...prev,
      [mcqId]: !prev[mcqId],
    }));
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };



  return (
    <div className={`col-md-9 ${darkMode ? "bg-dark text-light" : "bg-light text-dark"}`}>
      <style>
        {`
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
        .custom-dropdown {
  padding: 7px 30px 7px 10px;
  border-radius: 30px;
  border: 1px solid #ccc;
  background-color: #f9f9f9;
  color: #333; /* Default text color */
  font-size: 14px;
  font-family: Arial, sans-serif;
  appearance: none;
  background-image: url('data:image/svg+xml,%3Csvg width="12" height="8" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M1 1l5 5 5-5" stroke="%23333" stroke-width="1.5" fill="none" fill-rule="evenodd"/%3E%3C/svg%3E');
  background-repeat: no-repeat;
  background-position: calc(100% - 10px) center;
  cursor: pointer;
}

/* Selected option color */
.custom-dropdown:checked {
      background-color: blue;
}



.custom-dropdown option {
  padding: 100px;
}
  .filter-icon-button {
  background: none;
  border: none;
  cursor: pointer;
  margin-bottom: 10px;
}

.dropdown-container {
  display: flex;
      flex-direction: row;
  gap: 10px;
}

.custom-dropdown {
width: 140px;
  padding: 8px;
  border-radius: 20px;
  border: 1px solid #ccc;
}
  .filter-icon-button {
  background-color: black;
  color: white;
  border: none;
  padding: 8px;
  border-radius: 5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.filter-icon-button:hover {
  background-color: #333;
}
  .custom-dropdown {
  padding: 8px;
  border-radius: 30px;
  border: 1px solid #ccc;
  background-color: white;
  color: black;
  margin-bottom: 10px;
  width: 100%;
}
.custom-dropdown.selected {
  background-color: #000000; /* Bootstrap blue */
  color: white;
}
  .custom-dropdown.selected option {
  background-color:white; /* Bootstrap blue */
  color: black;
}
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
             svg{
             height:10px;
             width:10px;
             }
             
            }

            


        `}
      </style>
   {/* Header Container */}
      <div className={`show-style shadow-lg rounded ${darkMode ? "bg-dark text-white" : "bg-light text-dark"}`}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div class="main w-100">
            
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h4 className="mb-1" style={{ fontWeight: "bold", margin: 0 }}>
            Welcome to Campusfin.Com!

            </h4>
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

            <button
              onClick={() => setShowDropdowns(!showDropdowns)}
              className="filter-icon-button"
              title="Filter Categories"
            >
              <FaFilter size={20} />
            </button>
            
        </div>

         {/* Conditionally show dropdowns */}
     {showDropdowns && (
  <div className="dropdown-container">
    <select
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value)}
      className={
        selectedCategory !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
    >
      <option value="all">Domain</option>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.id}>
           ➤  {cat.name}
        </option>
      ))}
    </select>

    <select
      value={selectedSubcategory}
      onChange={(e) => setSelectedSubcategory(e.target.value)}
      className={
        selectedSubcategory !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
    >
      <option value="all">Module</option>
      {subcategories.map((subcat) => (
        <option key={subcat.id} value={subcat.id}>
           ➤  {subcat.name}
        </option>
      ))}
    </select>

    <select
      value={selectedchildcategory}
      onChange={(e) => setSelectedchildcategory(e.target.value)}
      className={
        selectedchildcategory !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
    >
      <option value="all">Focus area</option>
      
      {childcategories.map((childcat) => (
        
        <option key={childcat.id} value={childcat.id}>
          ➤  {childcat.name}
        </option>
      ))}
    </select>
    
  </div>
  
)}

      
   {showDropdowns && (
        <div className="dropdown-container">
       <select 
  onChange={handlePaperChange} 
  value={selectedPaper} 
   className={
        selectedPaper !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
  
>
  <option value="all">Papers</option>
  {papers.map((paper) => (
    <option key={paper.id} value={paper.id}>
       ➤  {paper.name}
    </option>
  ))}
</select>

<select 
  onChange={handleJobChange} 
  value={selectedJob} 
   className={
        selectedJob !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
>
  <option value="all">Jobs</option>
  {jobs.map((job) => (
    <option key={job.id} value={job.id}>
       ➤  {job.name}
    </option>
  ))}
</select>

<select 
  onChange={handleJobyearChange} 
  value={selectedJobyear} 
   className={
        selectedJobyear !== "all"
          ? "custom-dropdown selected"
          : "custom-dropdown"
      }
>
  <option value="all">Job Years</option>
  {jobyears.map((jobyear) => (
    <option key={jobyear.id} value={jobyear.id}>
       ➤  {jobyear.name}
    </option>
  ))}
</select>
        </div>
      )}
      {mcqs.data.length > 0 && (
  <div className="mt-4">
 {/* Desktop Version (Flex Layout) */}
<div className="d-none d-md-flex flex-column flex-md-row justify-content-between align-items-center gap-3 p-3 rounded shadow-sm border bg-white">
  <button
    className="btn btn-outline-dark px-4 py-2 fw-semibold d-flex align-items-center gap-2"
    onClick={() => handlePageClick(currentPage - 1)}
    disabled={currentPage === 1 || isLoading}
  >
    <span>&larr;</span> Previous
  </button>

  <span className="fw-semibold text-secondary text-center">
    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
  </span>

  <button
    className="btn btn-outline-dark px-4 py-2 fw-semibold d-flex align-items-center gap-2"
    onClick={() => handlePageClick(currentPage + 1)}
    disabled={currentPage === totalPages || isLoading}
  >
    Next <span>&rarr;</span>
  </button>
</div>

{/* Mobile Version (Pagination Style) */}
<div className="d-flex d-md-none justify-content-center align-items-center gap-1 mt-3">
  {/* First Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(1)}
    disabled={currentPage === 1}
  >
    &laquo;
  </button>

  {/* Prev Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(currentPage - 1)}
    disabled={currentPage === 1}
  >
    &larr;
  </button>

  {/* Page Numbers - Render Max 3 Around Current Page */}
  {currentPage > 2 && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage - 2)}
    >
      {currentPage - 2}
    </button>
  )}
  {currentPage > 1 && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage - 1)}
    >
      {currentPage - 1}
    </button>
  )}
<button className="btn btn-sm btn-dark">{currentPage}</button>

  {currentPage < totalPages && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage + 1)}
    >
      {currentPage + 1}
    </button>
  )}
  {currentPage + 1 < totalPages && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage + 2)}
    >
      {currentPage + 2}
    </button>
  )}

  {/* Next Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(currentPage + 1)}
    disabled={currentPage === totalPages}
  >
    &rarr;
  </button>

  {/* Last Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(totalPages)}
    disabled={currentPage === totalPages}
  >
    &raquo;
  </button>
</div>


  </div>
)}

          </div>
        </div>
      </div>
{/* MCQs List and Loading */}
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
        ) : mcqs.data.length === 0 ? (
          <p className="text-center">No MCQs available</p>
        ) : (
         <div className="row">
  {mcqs.data.map((mcq) => {
    const formattedDate = new Date(mcq.updated_at).toLocaleDateString("en-GB");
    return (
      <div key={mcq.id} className="col-md-12 mb-2">
        <div
          className={`card shadow-sm mcq-card ${
            darkMode ? "bg-secondary text-white" : "bg-light text-dark"
          }`}
        >
          <div className="card-body">
            <h5 className="card-title">{mcq.question}</h5>

           <MCQOptions
  mcqId={mcq.id}
  options={[mcq.option1, mcq.option2, mcq.option3, mcq.option4]}
  selectedOption={selectedAnswers[mcq.id]}
  correctAnswer={mcq.correct_answer}
  onAnswerChange={(selectedOption) =>
    handleAnswerChange(mcq.id, selectedOption, mcq.correct_answer) // ✅ now passing 3 args
  }
  darkMode={darkMode}
/>


            {selectedAnswers[mcq.id] && (
              <>
                <div className="mt-3 d-flex justify-content-between align-items-center">
                  <p className="text-muted mb-0">
                    Correct Answer: <strong>{mcq.correct_answer}</strong>
                  </p>

                  <div
                    className="d-flex align-items-center"
                    style={{ gap: "10px" }}
                  >
                   
                    <button
                      onClick={() => toggleDate(mcq.id)}
                      title="Click to show date"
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
                      <FaCalendarAlt style={{ width: "18px", height: "18px" }} />
                    </button>



 
                    <button
                    onClick={() => togglePapers(mcq.id)}
                      title={
                        "Total Papers: " +
                        mcq.job_years_names.join(", ")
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
                      ({JSON.parse(mcq.job_years_ids).length})
                    </button>

                    <button
                      onClick={() => toggleDescription(mcq.id)}
                      title="View Description"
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
                      <FaBook style={{ width: "18px", height: "18px" }} />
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
    {mcq.job_years_names && mcq.job_years_names.length > 0 ? (
      mcq.job_years_names.map((name, index) => (
        <li >{name}</li>
      ))
    ) : (
      <li>No Papers</li>
    )}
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

  {mcqs.data.length > 0 && (
  <div className="mt-4">
    {/* Prev / Next Buttons with Black Outline */}
    {/* Desktop Version (Flex Layout) */}
<div className="d-none d-md-flex flex-column flex-md-row justify-content-between align-items-center gap-3 p-3 rounded shadow-sm border bg-white">
  <button
    className="btn btn-outline-dark px-4 py-2 fw-semibold d-flex align-items-center gap-2"
    onClick={() => handlePageClick(currentPage - 1)}
    disabled={currentPage === 1 || isLoading}
  >
    <span>&larr;</span> Previous
  </button>

  <span className="fw-semibold text-secondary text-center">
    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
  </span>

  <button
    className="btn btn-outline-dark px-4 py-2 fw-semibold d-flex align-items-center gap-2"
    onClick={() => handlePageClick(currentPage + 1)}
    disabled={currentPage === totalPages || isLoading}
  >
    Next <span>&rarr;</span>
  </button>
</div>

{/* Mobile Version (Pagination Style) */}
<div className="d-flex d-md-none justify-content-center align-items-center gap-1 mt-3">
  {/* First Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(1)}
    disabled={currentPage === 1}
  >
    &laquo;
  </button>

  {/* Prev Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(currentPage - 1)}
    disabled={currentPage === 1}
  >
    &larr;
  </button>

  {/* Page Numbers - Render Max 3 Around Current Page */}
  {currentPage > 2 && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage - 2)}
    >
      {currentPage - 2}
    </button>
  )}
  {currentPage > 1 && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage - 1)}
    >
      {currentPage - 1}
    </button>
  )}
  <button className="btn btn-sm btn-dark">{currentPage}</button>
  {currentPage < totalPages && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage + 1)}
    >
      {currentPage + 1}
    </button>
  )}
  {currentPage + 1 < totalPages && (
    <button
      className="btn btn-sm btn-light"
      onClick={() => handlePageClick(currentPage + 2)}
    >
      {currentPage + 2}
    </button>
  )}

  {/* Next Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(currentPage + 1)}
    disabled={currentPage === totalPages}
  >
    &rarr;
  </button>

  {/* Last Page */}
  <button
    className="btn btn-sm btn-light"
    onClick={() => handlePageClick(totalPages)}
    disabled={currentPage === totalPages}
  >
    &raquo;
  </button>
</div>


    {/* Page Number Buttons */}
    <div className="d-none d-md-flex justify-content-center mt-3 gap-2 flex-wrap">
  {generatePageNumbers(currentPage, totalPages).map((page, index) =>
    page === '...' ? (
      <span key={index} className="px-2 fw-bold">...</span>
    ) : (
      <button
        key={page}
        className={`btn px-3 py-2 fw-semibold ${
          page === currentPage ? 'btn-dark text-white' : 'btn-outline-dark'
        }`}
        onClick={() => handlePageClick(page)}
        disabled={isLoading}
      >
        {page}
      </button>
    )
  )}
</div>

  </div>
)}


    </div>
  );
}

export default MCQDisplay;
