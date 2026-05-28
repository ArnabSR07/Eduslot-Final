import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

import {
  loginUser,
  registerUser,
} from "../api/authApi";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  BookOpen,
  Loader2,
  CheckCircle,
} from "lucide-react";

export default function AuthPage() {

  const navigate = useNavigate();

  const { login } = useAuth();

  const [isLogin, setIsLogin] =
    useState(true);

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [formData, setFormData] =
    useState({
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      role: "student",
    });

  const handleInputChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");

    if (success) setSuccess("");

  };

  const redirectUser = (role) => {

    if (role === "student") {

      navigate("/student/dashboard");

    }

    else if (role === "teacher") {

      navigate("/teacher/dashboard");

    }

    else if (role === "admin") {

      navigate("/admin/dashboard");

    }

  };

  const validateForm = () => {

    if (isLogin) {

      if (
        !formData.email ||
        !formData.password
      ) {

        setError(
          "Please fill in all fields"
        );

        return false;

      }

    } else {

      if (
        !formData.firstName ||
        !formData.lastName ||
        !formData.email ||
        !formData.password ||
        !formData.confirmPassword
      ) {

        setError(
          "Please fill in all fields"
        );

        return false;

      }

      if (
        formData.password !==
        formData.confirmPassword
      ) {

        setError(
          "Passwords do not match"
        );

        return false;

      }

      if (
        formData.password.length < 6
      ) {

        setError(
          "Password must be at least 6 characters"
        );

        return false;

      }

    }

    return true;

  };

  const handleSubmit = async () => {

    setError("");

    setSuccess("");

    const isValid = validateForm();

    if (!isValid) return;

    setLoading(true);

    try {

      let data;

      // LOGIN
      if (isLogin) {

        data = await loginUser(
          formData.email,
          formData.password
        );

      }

      // REGISTER
      else {

        data = await registerUser({
          name:
            `${formData.firstName}
            ${formData.lastName}`,

          email: formData.email,

          password: formData.password,

          role: formData.role,
        });

      }

      // save auth globally
      login(
        data.token,
        data.user
      );

      setSuccess(
        isLogin
          ? "Login successful!"
          : "Registration successful!"
      );

      // redirect
      setTimeout(() => {

        redirectUser(
          data.user.role
        );

      }, 1000);

    } catch (err) {

      console.log(err);

      setError(
        err.response?.data?.message ||
        "Something went wrong"
      );

    } finally {

      setLoading(false);

    }

  };

  const handleGoogleAuth = () => {

    window.location.href =
      "http://localhost:3000/api/auth/google";

  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        {/* Header */}

        <div className="text-center mb-8">

          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">

            <BookOpen className="w-8 h-8 text-white" />

          </div>

          <h1 className="text-3xl font-bold text-gray-800">
            Eduslot
          </h1>

          <p className="text-gray-600 mt-2">
            Connect Students & Teachers
          </p>

        </div>

        {/* Card */}

        <div className="bg-white rounded-2xl shadow-xl p-8">

          {/* Tabs */}

          <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg">

            <button
              onClick={() =>
                setIsLogin(true)
              }
              className={`flex-1 py-2 rounded-md font-medium transition-all ${
                isLogin
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Sign In
            </button>

            <button
              onClick={() =>
                setIsLogin(false)
              }
              className={`flex-1 py-2 rounded-md font-medium transition-all ${
                !isLogin
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Register
            </button>

          </div>

          {/* Alerts */}

          {error && (

            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">

              {error}

            </div>

          )}

          {success && (

            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2 mb-4">

              <CheckCircle className="w-4 h-4" />

              {success}

            </div>

          )}

          {/* Forms */}

          <div className="space-y-4">

            {!isLogin && (

              <div className="grid grid-cols-2 gap-4">

                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="border rounded-lg px-4 py-3"
                />

                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="border rounded-lg px-4 py-3"
                />

              </div>

            )}

            {/* Email */}

            <div className="relative">

              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

              <input
                type="email"
                name="email"
                placeholder="Enter Email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border rounded-lg"
              />

            </div>

            {/* Role */}

            {!isLogin && (

              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="w-full border rounded-lg px-4 py-3"
              >

                <option value="student">
                  Student
                </option>

                <option value="teacher">
                  Teacher
                </option>

              </select>

            )}

            {/* Password */}

            <div className="relative">

              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-10 pr-12 py-3 border rounded-lg"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >

                {showPassword
                  ? <EyeOff />
                  : <Eye />}

              </button>

            </div>

            {/* Confirm Password */}

            {!isLogin && (

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                placeholder="Confirm Password"
                value={
                  formData.confirmPassword
                }
                onChange={handleInputChange}
                className="w-full border rounded-lg px-4 py-3"
              />

            )}

            {/* Submit */}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all flex justify-center items-center gap-2"
            >

              {loading ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5" />

                  {isLogin
                    ? "Signing In..."
                    : "Creating Account..."}

                </>
              ) : (
                <>
                  {isLogin
                    ? "Sign In"
                    : "Create Account"}
                </>
              )}

            </button>

          </div>

        </div>

      </div>

    </div>
  );
}