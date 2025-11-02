import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';

function ViewFeedback() {
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchFeedback = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/feedback/student', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFeedback(response.data);
      } catch (error) {
        console.error('Error fetching feedback:', error);
        setError('Failed to load your feedback.');
      }
    };

    fetchFeedback();
  }, [navigate]);

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f4f4f4', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <nav style={{ backgroundColor: '#007bff', color: 'white', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderRadius: '5px', width: '100%', maxWidth: '600px' }}>
        <h2 style={{ margin: 0, color: 'white' }}>Your Submitted Feedback</h2>
        <button onClick={handleGoBack} style={{ backgroundColor: '#f8f9fa', color: '#007bff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>
          Back to Dashboard
        </button>
      </nav>
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', width: '100%', maxWidth: '600px' }}>
        {error && <p style={{ color: 'red', marginBottom: '10px', textAlign: 'center' }}>{error}</p>}
        {feedback.length === 0 && <p style={{ textAlign: 'center' }}>No feedback submitted yet.</p>}
        {feedback.map((item) => (
          <div key={item.id} style={{ border: '1px solid #ddd', borderRadius: '4px', padding: '15px', marginBottom: '10px' }}>
            <p>
              <strong style={{ color: '#555' }}>Course:</strong> {item.courseName ? item.courseName : 'N/A'}
            </p>
            <p>
              <strong style={{ color: '#555' }}>Teacher:</strong> {item.teacherName ? item.teacherName : 'N/A'}
            </p>
            <p>
              <strong style={{ color: '#555' }}>Rating:</strong> {item.rating}
            </p>
            <p>
              <strong style={{ color: '#555' }}>Comments:</strong> {item.comments}
            </p>
            <p>
              <strong style={{ color: '#555' }}>Submitted At:</strong> {format(new Date(item.createdAt), 'PPPppp')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ViewFeedback;