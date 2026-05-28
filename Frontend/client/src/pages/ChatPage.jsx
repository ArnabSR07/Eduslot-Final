import React from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { SocketProvider } from "../contexts/SocketContext";
import ChatContainer from "../components/Chat/ChatContainer";

const ChatPage = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg font-medium text-gray-500">Loading chat...</p>
      </div>
    );
  }

  const dashboardPath =
    user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";

  return (
    <SocketProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="flex items-center justify-between gap-4 p-4 bg-white border-b border-gray-200 shadow-sm z-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">EduSlot Messages</h1>
            <p className="text-sm text-gray-500">
              Real-time workspace for appointments and guidance.
            </p>
          </div>
          <Link
            to={dashboardPath}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm transition-all duration-200"
          >
            <FiArrowLeft className="w-4 h-4 text-gray-500" />
            Back to Dashboard
          </Link>
        </header>

        <main className="flex-1 h-[calc(100vh-4.65rem)] overflow-hidden">
          <ChatContainer currentUser={user} />
        </main>
      </div>
    </SocketProvider>
  );
};

export default ChatPage;
