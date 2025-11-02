import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import StudentDashboard from './components/StudentDashboard';
import FeedbackForm from './components/FeedbackForm';
import ViewFeedback from './components/ViewFeedback';
import AdminPanel from './components/AdminPanel';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<PrivateRoute><StudentDashboard /></PrivateRoute>} />
                <Route path="/feedback" element={<PrivateRoute><FeedbackForm /></PrivateRoute>} />
                <Route path="/view-feedback" element={<PrivateRoute><ViewFeedback /></PrivateRoute>} />
                <Route path="/admin" element={<PrivateRoute role="admin"><AdminPanel /></PrivateRoute>} />
                <Route path="/" element={<LoginPage />} />
            </Routes>
        </Router>
    );
}
const styles = {
    container: {
        fontFamily: 'Arial, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
        backgroundColor: '#f4f4f4',
        minHeight: '100vh',
    },
};

const PrivateRoute = ({ children, role }) => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    if (!token) {
        return <Navigate to="/login" />;
    }

    if (role && userRole !== role) {
        return <Navigate to="/dashboard" />;
    }

    return children;
};

export default App;