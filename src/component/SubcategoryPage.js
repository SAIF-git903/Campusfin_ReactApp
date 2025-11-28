import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

function SubcategoryPage() {
  const { subcategoryId } = useParams();
  const [childSubcategories, setChildSubcategories] = useState([]);

  useEffect(() => {
    const fetchChildSubcategories = async () => {
      try {
        const response = await fetch(
          `https://test.shahryarinfo.com//api/child-subcategories?parent_id=${subcategoryId}`
        );
        const data = await response.json();
        setChildSubcategories(data);
      } catch (error) {
        console.error("Error fetching child subcategories:", error);
      }
    };
 
    fetchChildSubcategories();
  }, [subcategoryId]);

  return (
    <div>
      <h2>Focus Area</h2>
      <ul>
        {childSubcategories.map((child) => (
          <li key={child.id}>{child.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default SubcategoryPage;
