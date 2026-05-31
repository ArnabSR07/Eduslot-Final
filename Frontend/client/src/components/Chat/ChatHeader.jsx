import React from "react";
import { FiCircle, FiUser } from "react-icons/fi";

const ChatHeader = ({ activeChat, currentUser, isConnected, typingUser, onEndSession }) => {
  const getRecipient = () => {
    if (!activeChat || !activeChat.participants) return { name: "Mentorship Chat", role: "" };
    return activeChat.participants.find((p) => p._id !== currentUser.id) || {
      name: "Mentorship Chat",
      role: "",
    };
  };

  const recipient = getRecipient();

  const getInitials = (name) => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  const getRandomColor = (name) => {
    const colors = [
      "from-pink-500 to-rose-500",
      "from-green-500 to-emerald-500",
      "from-yellow-500 to-orange-500",
      "from-indigo-500 to-purple-500",
      "from-red-500 to-pink-500",
      "from-teal-500 to-cyan-500",
    ];
    if (!name) return colors[0];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm z-10 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div
            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getRandomColor(
              recipient.name
            )} flex items-center justify-center text-white font-bold text-base shadow-sm`}
          >
            {getInitials(recipient.name)}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-800">
                {recipient.name}
              </h2>
              <span className="text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                {recipient.role}
              </span>
            </div>

            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
              <FiCircle
                className={`w-2 h-2 ${
                  isConnected ? "text-green-500" : "text-gray-400"
                } fill-current`}
              />
              <span>{isConnected ? "Connected" : "Disconnected"}</span>
            </p>
          </div>
        </div>

        {/* Right Action Side */}
        <div className="flex items-center gap-4">
          {/* Typing indicator */}
          {typingUser && (
            <div className="text-xs text-purple-600 bg-purple-50 px-3 py-1 rounded-full font-medium italic animate-pulse">
              {typingUser} is typing...
            </div>
          )}

          {/* End Session Button / Completed Badge */}
          {activeChat?.appointment?.status === "completed" ? (
            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-xl uppercase tracking-wider">
              Session Completed
            </span>
          ) : (
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to end this mentorship session? The chat room will become read-only.")) {
                  onEndSession();
                }
              }}
              className="text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 px-3.5 py-1.5 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              End Session
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;