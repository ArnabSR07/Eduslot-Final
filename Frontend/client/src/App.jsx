import React from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthPage from "./pages/AuthPage";

import StudentDashboardPage from "./pages/StudentDashboardPage";

import TeacherDashboardPage from "./pages/TeacherDashboardPage";

import AuthSuccess from "./pages/AuthSuccess";

import CompleteRegistration from "./pages/CompleteRegistration";

import AdminDashboardPage from "./pages/AdminDashboardPage";
import ChatPage from "./pages/ChatPage";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* AUTH */}

        <Route path="/" element={<AuthPage />} />

        <Route path="/auth/success" element={<AuthSuccess />} />

        <Route
          path="/complete-registration"
          element={<CompleteRegistration />}
        />

        {/* STUDENT */}

        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/chat"
          element={
            <ProtectedRoute role="student">
              <ChatPage />
            </ProtectedRoute>
          }
        />

        {/* TEACHER */}
        <Route
          path="/teacher/chat"
          element={
            <ProtectedRoute role="teacher">
              <ChatPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute role="teacher">
              <TeacherDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ADMIN */}

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
