import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Profile = ({ auth }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get('/users/me', {
          headers: {
            'x-auth-token': localStorage.getItem('token')
          }
        });
        setUser(res.data);
      } catch (err) {
        console.error(err.response.data);
      }
    };

    if (auth.isAuthenticated) {
      fetchUser();
    }
  }, [auth.isAuthenticated]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <img src="https://i.pravatar.cc/150" alt="Avatar" className="avatar" />
          <h2>{user.username}</h2>
          <p>{user.email}</p>
        </div>
        <div className="profile-stats">
          <div className="stat">
            <h3>12</h3>
            <p>Tests Taken</p>
          </div>
          <div className="stat">
            <h3>85%</h3>
            <p>Avg. Score</p>
          </div>
          <div className="stat">
            <h3>32</h3>
            <p>Notes Added</p>
          </div>
        </div>
        <div className="profile-actions">
          <button className="btn btn-primary">Edit Profile</button>
          <button className="btn">View Progress</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
