import React from "react";

import {
  Navigate,
} from "react-router-dom";

import {
  useAuth,
} from "../contexts/AuthContext";

const ProtectedRoute = ({
  children,
  role,
}) => {

  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  // loading
  if (loading) {

    return (
      <div className="h-screen flex justify-center items-center">

        <p className="text-lg">
          Loading...
        </p>

      </div>
    );
  }

  // not logged in
  if (!isAuthenticated) {

    return <Navigate to="/" />;

  }

  // role mismatch
  if (
    role &&
    user.role !== role
  ) {

    return <Navigate to="/" />;

  }

  return children;
};

export default ProtectedRoute;