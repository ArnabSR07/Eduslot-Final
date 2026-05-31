import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const AuthSuccess = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const loginCalled = useRef(false);

  useEffect(() => {
    if (loginCalled.current) return;

    const token = searchParams.get("token");
    const user = searchParams.get("user");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const parsedUser = user ? JSON.parse(decodeURIComponent(user)) : null;

      if (!parsedUser) {
        navigate("/");
        return;
      }

      loginCalled.current = true;
      login(token, parsedUser);

      if (parsedUser.role === "student") {
        navigate("/student/dashboard");
      } else if (parsedUser.role === "teacher") {
        navigate("/teacher/dashboard");
      } else if (parsedUser.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.log(error);
      navigate("/");
    }
  }, [login, navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">Signing you in...</h1>
        <p className="text-gray-500 mt-2">Preparing your workspace</p>
      </div>
    </div>
  );
};

export default AuthSuccess;
