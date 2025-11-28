import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ChildSubcategory from "./childSubcategory";
import { FaCopy } from "react-icons/fa";
import { useParams } from "react-router-dom";

import { useNavigate } from "react-router-dom";


function MCQs({ darkMode }) {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [papers, setPapers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showCopyMsg, setShowCopyMsg] = useState(false);

  const { country } = useParams(); // ✅ yahan se "pak" ya "indea" milega


console.log(country);
  const navigate = useNavigate();
  
  
  const slugify = (text) => {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
};

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryRes, subcategoryRes, papersRes, jobsRes] = await Promise.all([
          fetch("https://test.shahryarinfo.com/api/categories"),
         fetch("https://test.shahryarinfo.com/api/subcategories"),
  fetch(`https://test.shahryarinfo.com/api/papers?country=${country}`),  // ✅ use backticks here
  fetch(`https://test.shahryarinfo.com/api/jobs?country=${country}`),    // ✅ consistent with selected country
]);
        if (!categoryRes.ok || !subcategoryRes.ok || !papersRes.ok || !jobsRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const [categoryData, subcategoryData, papersData, jobsData] = await Promise.all([
          categoryRes.json(),
          subcategoryRes.json(),
          papersRes.json(),
          jobsRes.json(),
        ]);

        setCategories(categoryData);
        setSubcategories(subcategoryData);
        setPapers(Array.isArray(papersData.data) ? papersData.data : []);
        setJobs(jobsData.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={`container mt-2 p-4 shadow-lg rounded ${darkMode ? "bg-dark text-white" : "bg-light"}`}>
      <style>{`
        .hover-border:hover {
          border: 2px solid black !important;
          border-radius: 5px;
        }
      `}</style>

      {/* Show Subcategory MCQs */}
      {selectedSubcategory ? (
        <ChildSubcategory
          selectedSubcategory={selectedSubcategory.id}
          subcategoryName={selectedSubcategory.name}
          onBack={() => setSelectedSubcategory(null)}
        />
      ) : selectedJob ? (
    <ChildSubcategory
          selectedSubcategory={selectedJob.id}
          subcategoryName={selectedJob.name}
          slug={slugify(selectedJob.name)} // ✅ Passed here
          onBack={() => setSelectedJob(null)}
          darkMode={darkMode}
        />


      ) : (
        <>
          {/* Papers and Jobs Section */}
          <div className="mt-5">
          

          <div className="row align-items-center mb-3">
  <div className="col-md-12">
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
      <h3 className={`fw-semibold mb-0 ${darkMode ? "text-light" : "text-dark"}`}>
        Explore Papers
      </h3>
      <button
        className="btn btn-outline-dark d-flex align-items-center gap-2"
        onClick={() => {
          const currentUrl = window.location.href;
          navigator.clipboard.writeText(currentUrl);
          setShowCopyMsg(true);
          setTimeout(() => setShowCopyMsg(false), 3000);
        }}
      >
        <FaCopy />
      </button>
    </div>
  </div>

  {/* Toast Message */}
  {showCopyMsg && (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        backgroundColor: "#000",
        color: "#fff",
        padding: "10px 20px",
        borderRadius: "8px",
        boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
        zIndex: 9999,
        width: "250px",
        textAlign: "center",
      }}
    >
      🔗 Link copied to clipboard!
    </div>
  )}
</div>

            <div className="row g-4">
              {papers
                .filter((paper) => jobs.some((job) => job.paper_id === paper.id))
                .sort((a, b) => {
                  const aJobCount = jobs.filter((job) => job.paper_id === a.id).length;
                  const bJobCount = jobs.filter((job) => job.paper_id === b.id).length;
                  return bJobCount - aJobCount; // descending order
                })
                .map((paper) => {
                  const paperJobs = jobs.filter((job) => job.paper_id === paper.id);
                  return (
                    <div key={paper.id} className="col-md-4">
                      <div
                        className={`p-3 border rounded shadow-sm`}
                        style={{ cursor: "pointer" }}
                      >
                        <h5 className="text-center" style={{ color: "black" }}>{paper.name}</h5>
                        <p className="text-center" style={{ fontSize: "0.9rem" }}>{paper.country}</p>
                        <div className="row row-cols-1 g-2 mt-2">
                          {paperJobs.map((job) => (
                            <div key={job.id} className="col">
                            <div
  className={`p-2 border rounded text-center shadow-sm hover-border ${
    darkMode ? "bg-dark text-white" : "bg-light"
  }`}
  style={{ cursor: "pointer", fontSize: "0.9rem" }}
  onClick={() => {
          setSelectedJob({ id: job.id, name: job.name });
          const slug = slugify(job.name); 
  const jobId = job.id;

  const encodedId = btoa(job.id); // encodes ID like "MTAy" for 102

navigate(`/${country}/job/${encodedId}/${slug}`, {
  state: { id: job.id, name: job.name }, // optionally send raw ID for internal use
});

        }}
>
  {job.name}
</div>


                              
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default MCQs;
