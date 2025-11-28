import { useEffect, useState } from "react";

function McqsList() {
  const [mcqs, setMcqs] = useState([]);

  useEffect(() => {
    fetch("https://test.shahryarinfo.com/api/mcqs")
      .then((response) => response.json())
      .then((data) =>
        setMcqs(
          data.map((mcq) => ({
            ...mcq,
            subcategory_name: mcq.subcategory_name ? JSON.parse(mcq.subcategory_name) : [],
          }))
        )
      )
      .catch((error) => console.error("Error fetching MCQs:", error));
  }, []);

  return (
    <div>
      <h2>MCQs List</h2>
      {mcqs.map((mcq) => (
        <div key={mcq.id} style={{ border: "1px solid #ddd", padding: "10px", margin: "10px" }}>
          <h4>{mcq.question}</h4>
          <p><strong>Subjects:</strong> {mcq.Category_name}</p>
          
          {/* Ensure subcategory_name is parsed correctly */}
          <p><strong>Modules:</strong></p>
          <ul>
            {mcq.subcategory_name.length > 0
              ? mcq.subcategory_name.map((sub, index) => <li key={index}>{sub}</li>)
              : <li>No Module available</li>}
          </ul>

          {/* Display as an array string */}
          <p><strong>Display Modules:</strong> [{mcq.subcategory_name.join(", ")}]</p>

        </div>
      ))}
    </div>
  );
}

export default McqsList;
