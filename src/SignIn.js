import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Stethoscope, ArrowRight } from 'lucide-react';

const SignIn = () => {
    const [selectedRole, setSelectedRole] = useState(null); // 'user' or 'intern'
    const navigate = useNavigate();

    const handleSignIn = () => {
        if (!selectedRole) return;

        // Simulate "Sign In" by saving to local storage
        localStorage.setItem('userRole', selectedRole);

        // Redirect
        if (selectedRole === 'user') {
            navigate('/user-home');
        } else {
            navigate('/intern-home');
        }
    };

    return (
        <div className="page-content container">
            <div className="auth-container animate-fade-in">
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Welcome Back</h2>
                <p style={{ color: 'var(--soft-grey)' }}>Please select your role to continue</p>

                <div className="role-cards-wrapper">
                    {/* User Option */}
                    <div
                        className={`glass-panel role-card ${selectedRole === 'user' ? 'selected' : ''}`}
                        onClick={() => setSelectedRole('user')}
                    >
                        <div className="role-icon">
                            <User size={40} />
                        </div>
                        <h3>Female User</h3>
                        <p style={{ marginTop: '1rem', color: 'var(--soft-grey)', fontSize: '0.9rem' }}>
                            I want to check symptoms, upload scans, trace my health, or find a doctor.
                        </p>
                    </div>

                    {/* Intern Option */}
                    <div
                        className={`glass-panel role-card ${selectedRole === 'intern' ? 'selected' : ''}`}
                        onClick={() => setSelectedRole('intern')}
                    >
                        <div className="role-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                            <Stethoscope size={40} />
                        </div>
                        <h3>Intern Specialist</h3>
                        <p style={{ marginTop: '1rem', color: 'var(--soft-grey)', fontSize: '0.9rem' }}>
                            I am a medical trainee here to analyze cases, validate AI reports, and learn.
                        </p>
                    </div>
                </div>

                <div style={{ marginTop: '3rem', height: '50px' }}>
                    {selectedRole && (
                        <button className="btn btn-primary" onClick={handleSignIn} style={{ padding: '1rem 3rem', fontSize: '1.2rem', animation: 'fadeIn 0.3s ease' }}>
                            Enter as {selectedRole === 'user' ? 'Patient' : 'Intern'} <ArrowRight size={20} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SignIn;
