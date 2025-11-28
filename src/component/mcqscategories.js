import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ChildSubcategory from "./childSubcategory";
import { FaCopy } from "react-icons/fa";
import { useParams,useNavigate } from "react-router-dom";

function MCQs({ darkMode }) {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const { country } = useParams(); 
  
  const [showCopyMsg, setShowCopyMsg] = useState(false);
   console.log("get cou  11ntry" ,country);


  const navigate = useNavigate();


 


  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryRes, subcategoryRes] = await Promise.all([
          fetch("https://test.shahryarinfo.com/api/categories"),
          fetch("https://test.shahryarinfo.com/api/subcategories"),
        ]);

        if (!categoryRes.ok || !subcategoryRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const [categoryData, subcategoryData] = await Promise.all([
          categoryRes.json(),
          subcategoryRes.json(),
        ]);

        const sortedCategories = categoryData.slice().sort((a, b) => {
          const countA = subcategoryData.filter((sub) => sub.category_id === a.id).length;
          const countB = subcategoryData.filter((sub) => sub.category_id === b.id).length;
          return countB - countA;
        });

        setCategories(sortedCategories);
        setSubcategories(subcategoryData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const handleSubcategoryClick = (subcategoryId, subcategoryName) => {
    const encodedId = btoa(subcategoryId.toString());
    navigate(`/${country}/child-subcategory/${encodedId}/${subcategoryName}`);
  };

  return (
    <div className={`container mt-2 p-4 shadow-lg rounded ${darkMode ? "bg-dark text-white" : "bg-light"}`}>
      <style>{`
        .hover-border:hover {
          border: 2px solid black !important;
          border-radius: 5px;
        }
      `}</style>

<div className="row align-items-center"  style={{ marginBottom: "5px" }}>
  <div className="col-9 col-md-8 d-flex align-items-center">
    <h3 className={`fw-semibold mb-0 ${darkMode ? "text-light" : "text-dark"}`}>
      Explore Subjects
    </h3>
  </div>
  <div className="col-3 col-md-4 d-flex justify-content-end">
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


      <div className="row g-4">
        {categories.map((category) => (
          <div key={category.id} className="col-md-4">
            <div className={`p-3 border rounded shadow-sm ${darkMode ? "bg-secondary text-white" : "bg-white"}`}>
              <h5 className="text-center" style={{ color: "black" }}>{category.name}</h5>
              <div className="row row-cols-1 g-2 mt-2">
                {subcategories
                  .filter((sub) => sub.category_id === category.id)
                  .map((sub) => (
                    <div key={sub.id} className="col">
                      <div
                        className="p-2 text-center hover-border"
                        style={{ cursor: "pointer", fontSize: "0.9rem" }}
                        onClick={() => handleSubcategoryClick(sub.id, sub.name)}
                      >
                        {sub.name}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MCQs;
