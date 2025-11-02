import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';

function AdminPanel() {
    const [feedback, setFeedback] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token || role !== 'admin') {
            navigate('/login');
            return;
        }

        const fetchFeedback = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/feedback', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setFeedback(response.data);
            } catch (error) {
                console.error('Error fetching feedback:', error);
                setError('Failed to load feedback.');
            }
        };

        fetchFeedback();
    }, [navigate]);

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f4f4f4', minHeight: '100vh' }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Admin Panel</h2>
                {error && <p style={{ color: 'red', marginBottom: '15px', textAlign: 'center' }}>{error}</p>}

                {/* Removed Filter Section */}

                {feedback.length > 0 ? (
                    feedback.map((item) => (
                        <div key={item.id} style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '15px', borderRadius: '4px' }}>
                            <p><strong>Student:</strong> {item.studentUsername}</p> {/* Display Student Name */}
                            <p><strong>Course:</strong> {item.courseName}</p>
                            <p><strong>Teacher:</strong> {item.teacherName}</p>
                            <p><strong>Rating:</strong> {item.rating}</p>
                            {item.comments && <p><strong>Comments:</strong> {item.comments}</p>}
                            <p><strong>Submitted At:</strong> {format(new Date(item.createdAt), 'MMM d, yyyy h:mm:ss a \'GMT\'xxx')}</p>
                        </div>
                    ))
                ) : (
                    <p>{error || 'No feedback available.'}</p>
                )}

                <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login'); }}
                        style={{ backgroundColor: '#dc3545', color: 'white', padding: '10px 15px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '16px', marginTop: '20px' }}>
                    Logout
                </button>
            </div>
        </div>
    );
}

export default AdminPanel;