import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login ,setUser } from '../api/Authentification';
import { setAuthToken } from '../api/api';
import './Login.css'


const Login = () => {
    const [credentials, setCredentials] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            
            const response = await login(credentials);
        
            setAuthToken(response.data.token);
            setUser(response.data.user);
            
            
            navigate('/', { replace: true });
        } catch (error) {
            setError(error.message || 'Login failed. Please check your credentials.');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Login</h2>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit} className='loginform'>
                    <div className="form-group">
                        <label htmlFor="email">Email:</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={credentials.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password:</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={credentials.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className='logindiv'>
                    <button type="submit" className="login-button">
                        Login
                    </button></div>
                </form>
                <div className="signup-link">
                    <h3>Don't have an account? <Link to="/signup">Sign up</Link></h3>
                </div>
            </div>
        </div>
    );
};

export default Login; 