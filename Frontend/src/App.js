import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import HomePage from './components/HomePage';
import Login from './Auth/LoginBase';
import AdminApp from './Auth/Admin/App';



function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/Admin" element={<AdminApp />} />
          <Route path="/Login" element={<Login />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;