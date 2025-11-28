import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate,  } from "react-router-dom";
import { useParams } from "react-router-dom";
import { FaHome, FaChevronDown, FaChevronRight,FaStar  } from "react-icons/fa";

function Sidebar({ onSubcategorySelect, darkMode, sidebarOpen, toggleSidebar  }) {
  const navigate = useNavigate();
  const { country } = useParams();

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllPapers, setShowAllPapers] = useState(false);
  const [expandedPapers, setExpandedPapers] = useState({});
  const [hoveredCategory, setHoveredCategory] = useState(null); 




  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryRes, subcategoryRes, paperRes] = await Promise.all([
          fetch("https://test.shahryarinfo.com/api/categories"),
          fetch("https://test.shahryarinfo.com/api/subcategories"),
         
            fetch(`https://test.shahryarinfo.com/api/jobs?country=${country}`),
        ]);

        if (!categoryRes.ok || !subcategoryRes.ok || !paperRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const categoryData = await categoryRes.json();
        const subcategoryData = await subcategoryRes.json();
        const paperData = await paperRes.json();

        setCategories(categoryData);
        setSubcategories(subcategoryData);

        if (paperData.status) {
          setPapers(paperData.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const groupedPapers = papers.reduce((acc, paper) => {
    if (!acc[paper.paper_name]) acc[paper.paper_name] = [];
    acc[paper.paper_name].push(paper);
    return acc;
  }, {});

  const groupedSubcategories = categories.reduce((acc, category) => {
    acc[category.id] = subcategories.filter(
      (subcategory) => subcategory.category_id === category.id
    );
    return acc;
  }, {});

  const handleCategoryClick = (categoryId) => {
    setActiveCategory(activeCategory === categoryId ? null : categoryId);
  };

const handleSubcategoryClick = (subcategoryId, subcategoryName) => {
  const encodedId = btoa(subcategoryId.toString()); // Base64 encode the ID
  if (window.innerWidth < 768) {
    toggleSidebar(false); // Only close sidebar on mobile
  }
 navigate(`/${country}/child-subcategory/${encodedId}/${subcategoryName}`, {
  state: {
    id: subcategoryId,
    name: subcategoryName,
  },
});

};




  const handlecategoriesClick = (subcategoryId) => {
    if (window.innerWidth < 768) {
      toggleSidebar(false); // Only close sidebar on mobile
    }
    navigate(`/${country}/mcqscategories/`);
  };
 const handlepapersClick = () => {
  if (window.innerWidth < 768) {
    toggleSidebar(false); // Only close sidebar on mobile
  }
  navigate(`/${country}/papers`);
};
const handlejobClick = (subcategoryId, subcategoryName) => {
  if (window.innerWidth < 768) {
    toggleSidebar(false); // Only close sidebar on mobile
  }
  const encodedId = btoa(subcategoryId.toString());
  onSubcategorySelect(subcategoryId);
  navigate(`/${country}/job/${encodedId}/${subcategoryName}`);
};

const isLoggedIn = Boolean(localStorage.getItem("user"));


const handleStart = () => {
  if (window.innerWidth < 768) {
    toggleSidebar(false); // Only close sidebar on mobile
  }
  navigate(`/${country}/most-important`);
};

  const togglePaperExpand = (paperName) => {
    
    setExpandedPapers((prevState) => ({
      ...prevState,
      [paperName]: !prevState[paperName],
    }));
  };

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 6);
  const visiblePapers = showAllPapers ? papers : papers.slice(0, 6);

  return (
    <aside
      className={`sidebar border-end p-3 ${
        sidebarOpen ? "sidebar-open" : "sidebar-closed"
      } ${darkMode ? "bg-dark text-white" : "bg-light text-dark"}`}
      style={{ minHeight: "100vh", transition: "transform 0.3s ease-in-out" }}
    >
      {/* Home Button */}
      <button
  className={`btn ${darkMode ? "btn-outline-light" : "btn-primary"} w-100 d-flex align-items-center`}
  style={{
    backgroundColor: "black",
    color: "white",
    border: "1px solid black",
    marginBottom: "2px",
  }}
  onClick={() => {
    navigate(`/${country}`);
    if (window.innerWidth < 768) {
      toggleSidebar(false); // Only close sidebar on mobile
    }
  }}
>
  <FaHome className="me-2" /> Home
</button>


      
    {isLoggedIn && (
  <button 
    className={`btn ${darkMode ? "btn-outline-light" : "btn-primary"} w-100 d-flex align-items-center`}
    style={{
      backgroundColor: "black",
      color: "white",
      border: "1px solid black",
    }} 
    onClick={handleStart}
  >
    <FaStar className="me-2" /> Important & Repeated MCQs
  </button>
)}

      {/* Category List */}
      
   

<button
  className={`btn btn-link d-flex justify-content-between w-100 ${
    darkMode ? "text-white" : "text-dark"
  }`}
  onClick={handlecategoriesClick} // Don't pass JSX here
>
  <h4 className="mt-3 mb-2 mb-0">Explore Domain</h4>
</button>



      {loading ? (
        <p>Loading Subjects...</p>
      ) : error ? (
        <p className="text-danger">Error: {error}</p>
      ) : (
        <ul className="list-group">
          {visibleCategories.map((category) => {
            const isActive = activeCategory === category.id;

            return (
              <li
                key={category.id}
                className={`list-group-item ${darkMode ? "bg-secondary text-white" : ""}`}
                style={{
                  border:
                    hoveredCategory === category.id
                      ? "1px solid black"
                      : "1px solid transparent",
                  borderRadius: "5px",
                  marginBottom: "5px",
                }}
                onMouseEnter={() => setHoveredCategory(category.id)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                <button
                  className={`btn btn-link d-flex justify-content-between w-100 ${
                    darkMode ? "text-white" : "text-dark"
                  }`}
                  onClick={() => handleCategoryClick(category.id)}
                >
                  {category.name} {isActive ? <FaChevronDown /> : <FaChevronRight />}
                </button>

                {isActive && groupedSubcategories[category.id] && (
                  <ul className="list-group mt-2 ps-3">
                    {groupedSubcategories[category.id].map((subcategory) => (
                      <li
                        key={subcategory.id}
                    className={`p-2 text-center sub-div`} 
                  style={{ 
                    marginBottom: "5px",
                    transition: "border 0.3s ease",
                    listStyleType: "none",
                    border: "1px solid transparent",
                    borderRadius: "5px",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.border = "2px solid black"}
                  onMouseLeave={(e) => e.currentTarget.style.border = "2px solid transparent"}
              ><button
                className={`btn btn-link w-100 text-start ${
                  darkMode ? "text-white" : "text-dark"
                }`}
                onClick={() => handleSubcategoryClick(subcategory.id, subcategory.name)}
              >
                {subcategory.name}
              </button>

                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}

          {/* Show More Categories */}
          {categories.length > 6 && (
            <div className="list-group-item text-center">
              <button
                className={`btn btn-link w-100 ${darkMode ? "text-white" : "text-dark"}`}
                style={{
                  borderRadius: "50px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
                onClick={() => setShowAllCategories(!showAllCategories)}
              >
                {showAllCategories ? "Less" : "Read More..."}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  style={{
                    transition: "transform 0.3s",
                    transform: showAllCategories ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <path
                    fillRule="evenodd"
                    d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
                  />
                </svg>
              </button>
            </div>
          )}
        </ul>
      )}

   {/* Explore Papers */}
<div className="mt-4">
  <button
    className={`btn btn-link d-flex justify-content-between w-100 ${darkMode ? "text-white" : "text-dark"}`}
    onClick={handlepapersClick}
  >
    <h4 className="mt-3 mb-2 mb-0">Explore Papers</h4>
  </button>

  <ul className="list-group">
    {Object.keys(groupedPapers)
      .slice(0, showAllPapers ? Object.keys(groupedPapers).length : 6)
      .map((paperName) => (
        <li
          key={paperName}
          className={`list-group-item ${darkMode ? "bg-secondary text-white" : ""}`}
             style={{
               
                  borderRadius: "5px",
                  marginBottom: "5px",
                }}
          
        >
          <button
            className={`btn btn-link d-flex justify-content-between w-100 ${darkMode ? "text-white" : "text-dark"}`}
            onClick={() => togglePaperExpand(paperName)}
          >
            {paperName} {expandedPapers[paperName] ? <FaChevronDown /> : <FaChevronRight />}
          </button>

          {expandedPapers[paperName] && (
            <ul className="list-group mt-2 ps-3">
              {groupedPapers[paperName].map((paper) => (
             <li
  key={paper.id}
  className="p-2 text-center"
  style={{
    listStyleType: "none", // no marker
    marginBottom: "5px",
    border: "1px solid transparent",
    borderRadius: "10px",
  }}
  onMouseEnter={(e) => (e.currentTarget.style.border = "2px solid black")}
  onMouseLeave={(e) => (e.currentTarget.style.border = "2px solid transparent")}
>

                  <div className="d-flex align-items-center gap-2">
                    {paper.paper_icon && (
                      <img
                        src={`https://test.shahryarinfo.com${paper.paper_icon}`}
                        alt={paper.name}
                        width={24}
                        height={24}
                        style={{ borderRadius: "50%", objectFit: "cover" }}
                      />
                    )}
                   <button
  className={`btn btn-link w-100 text-start ${darkMode ? "text-white" : "text-dark"}`}
  onClick={() => handlejobClick(paper.id, paper.name)}
>
  {paper.name}
</button>

                  </div>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
  </ul>

  {Object.keys(groupedPapers).length > 6 && (
    <div className="list-group-item text-center">
              <button
                className={`btn btn-link w-100 ${darkMode ? "text-white" : "text-dark"}`}
                style={{
                  borderRadius: "50px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
        onClick={() => setShowAllPapers(!showAllPapers)}
      >
        {showAllPapers ? "Less" : "Read More..."}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  style={{
                    transition: "transform 0.3s",
                    transform: showAllCategories ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <path
                    fillRule="evenodd"
                    d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
                  />
                </svg>
      </button>
    </div>
  )}
</div>

    </aside>
  );
}

export default Sidebar;
