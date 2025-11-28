import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaUser, FaSearch, FaTimes, FaBars } from 'react-icons/fa';
import './Navbar.css';

function Navbar({ title, darkMode, toggleSidebar, isAuthenticated }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [points, setPoints] = useState(0);

  const { country } = useParams();
  const navigate = useNavigate();

  // Whenever isAuthenticated changes, load user and points
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser);

      fetch(`/api/user-points?id=${storedUser.id}`)
        .then(res => res.json())
        .then(data => setPoints(data.points || 0))
        .catch(() => setPoints(0));
    } else {
      setUser(null);
      setPoints(0);
    }
  }, [isAuthenticated]); // 🔑 run whenever user logs in/out

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/${country}/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setPoints(0);
    setMenuOpen(false);
    navigate(`/${country}`);
  };

  return (
    <nav className="navbar" style={{
      background: darkMode ? '#333' : '#f0f4f7',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
      position: 'relative',
    }}>
      <button onClick={toggleSidebar} className={`btn ${darkMode ? 'btn-outline-light' : 'btn-outline-dark'} d-md-none`}>
        <FaBars />
      </button>

      <Link to={`/${country}`} style={{
        fontSize: '1.8rem', fontWeight: '700',
        color: darkMode ? '#fff' : '#333', textDecoration: 'none'
      }}>
        {title}
      </Link>

      <form onSubmit={handleSearchSubmit} className="d-none d-md-flex" style={{
        alignItems: 'center',
        borderRadius: '30px',
        border: '1px solid #e0e0e0',
        padding: '5px 20px',
        backgroundColor: darkMode ? '#555' : '#fff',
        width: '850px',
      }}>
        <FaSearch onClick={handleSearchSubmit} style={{height: '20px', width: '20px', color: '#aaa', marginRight: '10px', cursor: 'pointer'}}/>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..."
          style={{
            border: 'none',
            outline: 'none',
            width: '100%',
            padding: '8px',
            fontSize: '1rem',
            backgroundColor: 'transparent',
            color: darkMode ? '#fff' : '#333'
          }}
        />
      </form>

      <div className="mobile-search-icon d-md-none" style={{ cursor: 'pointer', fontSize: '1.5rem' }} onClick={() => setSearchOpen(!searchOpen)}>
        <FaSearch style={{ height: '20px', width: '20px' }} />
      </div>

      {searchOpen && (
        <form onSubmit={handleSearchSubmit} style={{
          position: 'absolute',
          top: '80px',
          left: '10px',
          right: '10px',
          backgroundColor: darkMode ? '#555' : '#fff',
          borderRadius: '30px',
          border: '1px solid #e0e0e0',
          padding: '10px',
          display: 'flex',
          alignItems: 'center',
          zIndex: 1000,
        }}>
          <FaSearch style={{height: '20px', width: '20px', color: '#aaa', marginRight: '10px'}} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              padding: '8px',
              fontSize: '1rem',
              backgroundColor: 'transparent',
              color: darkMode ? '#fff' : '#333'
            }}
          />
          <FaTimes style={{height: '20px', width: '20px', cursor: 'pointer', marginLeft: '10px'}} onClick={() => setSearchOpen(false)}/>
        </form>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {user && (
          <>
            <span className="hide-mobile"  style={{ color: darkMode ? '#fff' : '#333', fontWeight: 'bold' }}>{user.name}</span>
            {/* <span style={{ color: darkMode ? '#fff' : '#333', fontWeight: 'bold' }}>💧 {points}</span> */}
          </>
        )}
        <div style={{ position: 'relative' }}>
          <FaUser
            style={{ height: '20px', width: '20px', cursor: 'pointer', color: darkMode ? '#fff' : '#333' }}
            onClick={() => setMenuOpen(!menuOpen)}
          />
          {menuOpen && (
            <div style={{
              position: 'absolute',
              top: '40px',
              right: 0,
              backgroundColor: darkMode ? '#444' : '#fff',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              padding: '10px',
              borderRadius: '6px',
              zIndex: 1000,
              minWidth: '160px'
            }}>
              {user ? (
                <>
                  <div style={{padding: '8px', borderBottom: '1px solid #ddd'}}>
                    <strong>{user.name}</strong><br/>
                    <small>{user.email}</small>
                  </div>
                  <Link to={`/${country}/user`} style={{display: 'block', padding: '8px', color: darkMode ? '#fff' : '#333'}} onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                  <div onClick={handleLogout} style={{display: 'block', padding: '8px', cursor: 'pointer', color: darkMode ? '#fff' : '#333'}}>
                    Logout
                  </div>
                </>
              ) : (
                <Link to={`/${country}/login`} style={{display: 'block', padding: '8px', color: darkMode ? '#fff' : '#333'}} onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
