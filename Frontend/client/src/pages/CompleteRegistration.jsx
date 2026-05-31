import React, { useState } from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import { googleRegister } from "../api/authApi";

import { useAuth } from "../contexts/AuthContext";

const CompleteRegistration = () => {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [searchParams] = useSearchParams();

  const [role, setRole] = useState("student");

  const [loading, setLoading] = useState(false);

  const name = searchParams.get("name");

  const email = searchParams.get("email");

  const googleId = searchParams.get("googleId");

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const data = await googleRegister({
        name,

        email,

        googleId,

        role,
      });

      login(data.token, data.user);

      if (data.user.role === "student") {
        navigate("/student/dashboard");
      } else if (data.user.role === "teacher") {
        navigate("/teacher/dashboard");
      }
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Complete Registration
        </h1>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>

            <input
              value={name || ""}
              readOnly
              className="w-full border rounded-lg px-4 py-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>

            <input
              value={email || ""}
              readOnly
              className="w-full border rounded-lg px-4 py-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Select Role
            </label>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border rounded-lg px-4 py-3"
            >
              <option value="student">Student</option>

              <option value="teacher">Teacher</option>
            </select>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            {loading ? "Creating Account..." : "Complete Registration"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompleteRegistration;
