import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function StudentDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f4f4f4', minHeight: '100vh' }}>
      <nav style={{ backgroundColor: '#007bff', color: 'white', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderRadius: '5px' }}>
        <h2 style={{ margin: 0 }}>Student Dashboard</h2>
        <button onClick={handleLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>Logout</button>
      </nav>
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}>
        <h3 style={{ marginBottom: '15px', color: '#333' }}>Actions</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Link to="/feedback" style={{ backgroundColor: '#28a745', color: 'white', padding: '10px 15px', textDecoration: 'none', borderRadius: '4px', display: 'inline-block', width: 'fit-content' }}>Provide Feedback</Link>
          {/* <Link to="/view-feedback" style={{ backgroundColor: '#007bff', color: 'white', padding: '10px 15px', textDecoration: 'none', borderRadius: '4px', display: 'inline-block', width: 'fit-content' }}>View Submitted Feedback</Link> */}
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;