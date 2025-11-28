import React, { useState, useEffect } from "react";

import { FaHome } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import "./ChildSubcategory.css";
import { useParams, useNavigate } from "react-router-dom";
import { FaCopy } from "react-icons/fa";


function ChildSubcategory({ selectedSubcategory, onBack, darkMode }) {
  const { subcategoryId, subcategoryName, country } = useParams();
  const navigate = useNavigate();

  const decodedId = atob(subcategoryId); // decode base64 ID

  const [childSubcategories, setChildSubcategories] = useState([]);
  const [jobYears, setJobYears] = useState([]);
  const [showCopyMsg, setShowCopyMsg] = useState(false);


  useEffect(() => {
     console.log("Decoded Subcategory ID:", decodedId);
    console.log("Subcategory Name:", subcategoryName);
    const fetchChildSubcategoriesAndJobYears = async () => {
      try {
        const childSubResponse = await fetch("https://test.shahryarinfo.com/api/child-subcategories");
        if (!childSubResponse.ok) throw new Error("Failed to fetch child subcategories");

        const childSubData = await childSubResponse.json();
       const filteredChildSubcategories = childSubData.filter(
  child => child.subcategory_id == decodedId
);
        setChildSubcategories(filteredChildSubcategories);

        const jobYearsResponse = await fetch("https://test.shahryarinfo.com/api/jobyears");
        if (!jobYearsResponse.ok) throw new Error("Failed to fetch job years");

        const jobYearsData = await jobYearsResponse.json();
        const filteredJobYears = jobYearsData.filter(
          jobYear => jobYear.job_id == selectedSubcategory
        );
        setJobYears(filteredJobYears);

      } catch (error) {
        console.error("Error fetching child subcategories or job years:", error);
      }
    };

  if (decodedId) {
  fetchChildSubcategoriesAndJobYears();
}

  }, [selectedSubcategory]);

  const removeEmojis = (text) => {
    return text?.replace(
      /([\u2700-\u27BF]|[\uE000-\uF8FF]|[\uD83C-\uDBFF\uDC00-\uDFFF]|[\uFE00-\uFE0F]|\u24C2|\uD83D[\uDC00-\uDE4F\uDE80-\uDEF6])/g,
      ""
    );
  };

  const slugify = (text) => {
    return removeEmojis(text)
      .toLowerCase()
      .replace(/\s+/g, '-')       // Replace spaces with -
      .replace(/[^\w\-]+/g, '')   // Remove all non-word chars
      .replace(/\-\-+/g, '-')     // Replace multiple - with single -
      .replace(/^-+/, '')         // Trim - from start
      .replace(/-+$/, '');        // Trim - from end
  };



  const handleChildSubcategoryClick = (childSubcategoryId, childSubcategoryName, ) => {
  const safeName = slugify(childSubcategoryName); // same as before
    const safeid = btoa(childSubcategoryId.toString());
    navigate(`/${country}/displaycatemcqs/${safeid}/${safeName}`, {
    state: { childSubcategoryId, childSubcategoryName, subcategoryName,subcategoryId }, // ✅ pass ID via state
  });
};

 







  const handlejobyearClick = (jobyearId, jobyearName) => {
    const safeName = slugify(jobyearName);
    
     const safeid = btoa(jobyearId.toString());
    navigate(`/${country}/displayjobmcqs/${safeid}/${safeName}`, {
      state: { jobyearId: jobyearName},
    });
  };




  return (
    <div className={`container mt-2 p-4 shadow-lg rounded ${darkMode ? "bg-dark text-white" : "bg-light text-dark"}`}>
     <div className="d-flex align-items-center justify-content-between mb-3">
  <h4 className="mb-0">{removeEmojis(subcategoryName)}</h4>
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
            
                </div>
      </div>

      {/* Child Subcategories */}
      {childSubcategories.length > 0 && (
        <div className="row g-3 mb-5">
          {childSubcategories.map((child) => (
            <div key={child.id} className="col-md-4">
              <div 
                className={`card-box ${darkMode ? "bg-secondary text-white" : "bg-white text-dark"}`}
               onClick={() => handleChildSubcategoryClick(child.id, child.name)}

              >
                <h5>{child.name}</h5>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Years */}
      {jobYears.length > 0 && (
        <>
          <div className="row g-3">
            {jobYears.map((job) => (
              <div key={job.id} className="col-md-4">
                <div 
                  className={`card-box ${darkMode ? "bg-secondary text-white" : "bg-white text-dark"}`}
                  onClick={() => handlejobyearClick(job.id, job.name)}
                >
                  <h5>{job.name}</h5>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* No data fallback */}
      {childSubcategories.length === 0 && jobYears.length === 0 && (
        <div className="text-center mt-5">
          <h5>Loading...</h5>
        </div>
      )}
    </div>
  );
}

export default ChildSubcategory;
