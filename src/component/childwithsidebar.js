import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { FaHome } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import "./ChildSubcategory.css";
import { FaCopy } from "react-icons/fa";

function ChildSubcategory({ darkMode, onBack }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, slug, country } = useParams();
  const [showCopyMsg, setShowCopyMsg] = useState(false);
  // Decode base64 ID
  const decodedId = atob(id); // "MTAy" → "102"
   
  const [childSubcategories, setChildSubcategories] = useState([]);
  const [jobYears, setJobYears] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [subcategoryName, setSubcategoryName] = useState(null);
  


  const slugify = (text) =>
    removeEmojis(text)
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w\-]+/g, "")
      .replace(/\-\-+/g, "-")
      .replace(/^-+/, "")
      .replace(/-+$/, "");

  const removeEmojis = (text) =>
    text?.replace(
      /([\u2700-\u27BF]|[\uE000-\uF8FF]|[\uD83C-\uDBFF\uDC00-\uDFFF]|[\uFE00-\uFE0F]|\u24C2|\uD83D[\uDC00-\uDE4F\uDE80-\uDEF6])/g,
      ""
    );

  // Step 1: Determine selectedSubcategory and subcategoryName
  useEffect(() => {
    const fromState = location.state;

    if (fromState?.id && fromState?.name) {
      setSelectedSubcategory(fromState.id);
      setSubcategoryName(fromState.name);
    } else {
      // Fallback: decode ID and fetch name
      setSelectedSubcategory(decodedId);

      fetch("https://test.shahryarinfo.com/api/subcategories")
        .then((res) => res.json())
        .then((data) => {
          const match = data.find(
            (sub) => String(sub.id) === String(decodedId)
          );
          if (match) setSubcategoryName(match.name);
        })
        .catch((err) =>
          console.error("Error fetching subcategory name:", err)
        );
    }
  }, [location.state, decodedId]);

  // Step 2: Fetch related child subcategories and job years
  useEffect(() => {
    if (!selectedSubcategory) return;

    const fetchData = async () => {
      try {
        const [childSubRes, jobYearsRes] = await Promise.all([
          fetch("https://test.shahryarinfo.com/api/child-subcategories"),
          fetch("https://test.shahryarinfo.com/api/jobyears"),
        ]);

        const childData = await childSubRes.json();
        const jobData = await jobYearsRes.json();

        setChildSubcategories(
          childData.filter(
            (child) => child.subcategory_id == selectedSubcategory
          )
        );
        setJobYears(
          jobData.filter((job) => job.job_id == selectedSubcategory)
        );
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [selectedSubcategory]);

  const handleChildSubcategoryClick = (childId, childName) => {
    const safeName = slugify(childName);
    navigate(`/displaymcqs/${safeName}`, {
      state: {
        childSubcategoryId: childId,
        childSubcategoryName: childName,
        subcategoryName,
      },
    });
  };

  const handleJobYearClick = (jobId, jobName) => {
    const safeName = slugify(jobName);
    
     const safeid = btoa(jobId.toString());
    navigate(`/${country}/displayjobmcqs/${safeid}/${safeName}`, {
      state: { jobyearId: jobId, jobyearName: jobName },
    });
  };

  return (
    <div
      className={`container mt-2 p-4 shadow-lg rounded ${
        darkMode ? "bg-dark text-white" : "bg-light text-dark"
      }`}
    >
      <h4 className="mb-3">{removeEmojis(subcategoryName)}</h4>

      {/* Back and Breadcrumb */}
        <div className="mb-4 d-flex align-items-center flex-wrap">
            <div className="mb-4 d-flex align-items-center flex-wrap">
            <button
              className="btn btn-link p-0 d-flex align-items-center"
              style={{
                textDecoration: "none",
                color: darkMode ? "white" : "black",
                cursor: "pointer"
              }}
            >
              <FaHome className="me-1" />
              <span onClick={onBack}>Home</span>
            </button>
    
            <span className="mx-2" style={{ color: "green" }}>»</span>
    
            <span style={{ cursor: "pointer" }} onClick={onBack}>
              {removeEmojis(subcategoryName)}
            </span>
    </div>
             <div className="col-md-4 d-flex justify-content-md-end">
             <button
  className="btn btn-outline-dark d-flex align-items-center gap-2"
  onClick={() => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl);
    setShowCopyMsg(true);
    setTimeout(() => setShowCopyMsg(false), 3000); // hide after 3s
  }}
  
>
  <FaCopy /> 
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

      {/* Hide child subcategories if route contains "job" */}
{!location.pathname.includes("/job/") &&
  childSubcategories.length > 0 && (
    <div className="row g-3 mb-5">
      {childSubcategories.map((child) => (
        <div key={child.id} className="col-md-4">
          <div
            className={`card-box ${
              darkMode ? "bg-secondary text-white" : "bg-white text-dark"
            }`}
            onClick={() =>
              handleChildSubcategoryClick(child.id, child.name)
            }
          >
            <h5>{child.name}</h5>
          </div>
        </div>
      ))}
    </div>
  )
}

      {/* Job Years */}
      {jobYears.length > 0 && (
        <div className="row g-3">
          {jobYears.map((job) => (
            <div key={job.id} className="col-md-4">
              <div
                className={`card-box ${
                  darkMode ? "bg-secondary text-white" : "bg-white text-dark"
                }`}
                onClick={() => handleJobYearClick(job.id, job.name)}
              >
                <h5>{job.name}</h5>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No data fallback */}
      {childSubcategories.length === 0 && jobYears.length === 0 && (
        <div className="text-center mt-5">
          <h5>Focus area is currently undefined</h5>
        </div>
      )}
    </div>
  );
}

export default ChildSubcategory;
