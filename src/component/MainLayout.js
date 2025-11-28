import React from "react";
import { Outlet, useParams } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const MainLayout = ({
  darkMode,
  toggleDarkMode,
  isAuthenticated,
  handleLogout,
  handleSubcategorySelect,
  sidebarOpen,
  toggleSidebar,
  selectedSubcategory,
  setSidebarOpen 

}) => {
  const { country } = useParams(); // ✅ read country from URL

  return (
    <div className={`container-fluid ${darkMode ? "bg-dark text-white" : "bg-light text-dark"}`}>
      <Navbar
        title="CampusFin."
        onLogout={handleLogout}
        isAuthenticated={isAuthenticated}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        sidebarOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        country={country}
      />

      <div className="row">
        <div className={`col-md-3 ${sidebarOpen ? "" : "d-none"}`}>
        <Sidebar
  country={country}
 
  sidebarOpen={sidebarOpen}
  toggleSidebar={toggleSidebar}
  darkMode={darkMode}
  onSubcategorySelect={handleSubcategorySelect}
/>

        </div>


        <div className={sidebarOpen ? "col-md-9" : "col-md-12"}>
          <Outlet /> {/* ✅ renders child routes */}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default MainLayout;
