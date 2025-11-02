import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function FeedbackForm() {
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courseId, setCourseId] = useState('');
    const [teacherId, setTeacherId] = useState('');
    const [rating, setRating] = useState('');
    const [comments, setComments] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchCourses = async () => {
            try {
                const coursesResponse = await axios.get('http://localhost:5000/api/courses', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setCourses(coursesResponse.data);
            } catch (error) {
                console.error('Error fetching courses:', error);
                setError('Failed to load courses.');
            }
        };

        const fetchTeachers = async () => {
            try {
                const teachersResponse = await axios.get('http://localhost:5000/api/teachers', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setTeachers(teachersResponse.data);
            } catch (error) {
                console.error('Error fetching teachers:', error);
                setError('Failed to load teachers.');
            }
        };

        fetchCourses();
        fetchTeachers();
    }, [navigate]);

    const handleGoBack = () => {
        const role = localStorage.getItem('role');
        if (role === 'admin') {
            navigate('/admin');
        } else {
            navigate('/dashboard');
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        if (!courseId && !teacherId) {
            setError('Please select at least one course or teacher.');
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/feedback', {
                courseId,
                teacherId,
                rating,
                comments,
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            setSuccess('Feedback submitted successfully!');
            setCourseId('');
            setTeacherId('');
            setRating('');
            setComments('');
        } catch (error) {
            console.error('Error submitting feedback:', error);
            setError('Failed to submit feedback.');
        }
    };

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f4f4f4', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <nav style={{ backgroundColor: '#007bff', color: 'white', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderRadius: '5px', width: '100%', maxWidth: '600px' }}>
                <h2 style={{ margin: 0, color: 'white' }}>Provide Feedback</h2>
                <button onClick={handleGoBack} style={{ backgroundColor: '#f8f9fa', color: '#007bff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>
                    Back to Dashboard
                </button>
            </nav>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', width: '100%', maxWidth: '600px' }}>
                {error && <p style={{ color: 'red', marginBottom: '10px', textAlign: 'center' }}>{error}</p>}
                {success && <p style={{ color: 'green', marginBottom: '10px', textAlign: 'center' }}>{success}</p>}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="course" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Course:</label>
                        <select id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px' }}>
                            <option value="">Select Course</option>
                            {courses.map((course) => (
                                <option key={course.id} value={course.id}>
                                    {course.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="teacher" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Teacher:</label>
                        <select id="teacher" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px' }}>
                            <option value="">Select Teacher</option>
                            {teachers.map((teacher) => (
                                <option key={teacher.id} value={teacher.id}>
                                    {teacher.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                        <label htmlFor="rating" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Rating:</label>
                        <input
                            type="number"
                            id="rating"
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                            min="1"
                            max="5"
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px' }}
                        />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                        <label htmlFor="comments" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>Comments:</label>
                        <textarea
                            id="comments"
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '16px', minHeight: '100px' }}
                        />
                    </div>
                    <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', padding: '12px 15px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '16px', width: '100%' }}>Submit Feedback</button>
                </form>
            </div>
        </div>
    );
}

export default FeedbackForm;