import React, { useState, createContext, useContext, useEffect } from 'react';
import apiClient from '../utils/apiClient';

// Create the context
export const AppContext = createContext();

// Create a custom hook for easy access
export const useAppContext = () => {
  return useContext(AppContext);
};

// Create the Provider component
export const AppProvider = ({ children }) => {
  // 3. Initialize state from localStorage
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null); // Replaces 'auth'
  const [modal, setModal] = useState({ message: '', type: 'error' });

  // 4. Sync token with localStorage (apiClient interceptor injects Authorization header)
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  // 5. This effect runs ONCE when the app first loads
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          // If we have a token, get the user's profile
          const { data } = await apiClient.get('/auth/profile');
          setUser(data); // Save the user data
        } catch (error) {
          // If token is invalid, log them out
          logout();
        }
      }
    };
    loadUser();
  }, [token]); // We re-run this if the token changes

  // --- Auth Functions ---
  
  // 6. (REPLACED) 'login' now saves the token and user data
  const login = (token, userData) => {
    setToken(token);
    setUser(userData);
  };
  
  // 'adminLogin' is no longer needed, the main 'login' handles it.
  // We'll keep it so your LoginPage.jsx doesn't break.
  const adminLogin = (token, userData) => {
    login(token, userData);
  };

  // 7. (REPLACED) 'logout' now clears the token and user
  const logout = () => {
    setToken(null);
    setUser(null);
  };
  
  // --- Modal Functions (Unchanged) ---
  const showModal = (message, type = 'error') => {
    setModal({ message, type });
  };

  const closeModal = () => {
    setModal({ message: '', type: 'error' });
  };

  // 8. Update the values shared with the app
  const value = {
    token,  // Share the token
    user,   // Share the user object
    isAdmin: user?.role === 'admin', // Share if user is admin
    isLoggedIn: !!user, // Share if user is logged in
    login,
    adminLogin,
    logout,
    modal,
    showModal,
    closeModal,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};