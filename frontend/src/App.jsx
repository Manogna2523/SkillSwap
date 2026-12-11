
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skills";
import FindPartners from "./pages/FindPartners";
import MyRequests from "./pages/MyRequests";
import Profile from "./pages/Profile";
import Feedback from "./pages/Feedback";
import Notifications from "./pages/Notifications";
import Chat from "./pages/Chat";
import Materials from "./pages/Materials";
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />

        <Route path="/skills" element={
          <ProtectedRoute><Skills /></ProtectedRoute>
        } />

        <Route path="/find-partners" element={
          <ProtectedRoute><FindPartners /></ProtectedRoute>
        } />

        <Route path="/requests" element={
          <ProtectedRoute><MyRequests /></ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        <Route path="/feedback" element={
          <ProtectedRoute><Feedback /></ProtectedRoute>
        } />

        <Route path="/notifications" element={
          <ProtectedRoute><Notifications /></ProtectedRoute>
        } />

        <Route path="/chat" element={
          <ProtectedRoute><Chat /></ProtectedRoute>
        } />
        <Route
  path="/materials"
  element={
    <ProtectedRoute>
      <Materials />
    </ProtectedRoute>
  }
/>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
