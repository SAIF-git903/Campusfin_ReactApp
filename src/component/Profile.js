import React, { useContext } from 'react';
import { AuthContext } from './AuthContext';
import { Navigate } from 'react-router-dom';

function Profile() {
  const { user, isLoggedIn } = useContext(AuthContext);

  if (!isLoggedIn) {
    // Redirect to login if not logged in
    return <Navigate to="/login" />;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1>User Profile</h1>
      <p><strong>Username:</strong> {user.username}</p>
      <p><strong>Email:</strong> {user.email}</p>
      {/* Add more user info here */}
    </div>
  );
}

export default Profile;
