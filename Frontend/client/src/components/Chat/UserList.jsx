import React, { useState } from "react";
import { FiMessageSquare, FiSearch, FiCircle, FiActivity } from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";

const UserList = ({
  chats,
  activeChat,
  setActiveChat,
  currentUser,
  isConnected,
  loadingChats,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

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

  const getRecipient = (chat) => {
    if (!chat || !chat.participants) return { name: "Mentorship Room", role: "" };
    return chat.participants.find((p) => p._id !== currentUser.id) || {
      name: "Mentorship Room",
      role: "",
    };
  };

  const formatTime = (timestamp) => {
    try {
      if (!timestamp) return "";
      return formatDistanceToNow(new Date(timestamp), { addSuffix: false })
        .replace("about ", "")
        .replace("less than a minute", "now")
        .replace("minute", "m")
        .replace("minutes", "m")
        .replace("hour", "h")
        .replace("hours", "h")
        .replace("day", "d")
        .replace("days", "d");
    } catch (error) {
      return "";
    }
  };

  // Filter chats by recipient name
  const filteredChats = chats.filter((chat) => {
    const recipient = getRecipient(chat);
    return recipient.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0">
      {/* Header Info */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-blue-500">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
            <FiMessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base">Conversations</h3>
            <p className="text-purple-100 text-xs flex items-center gap-1">
              <FiCircle
                className={`w-2 h-2 ${
                  isConnected ? "text-green-300" : "text-red-300"
                } fill-current`}
              />
              <span>{isConnected ? "Server Synced" : "Offline"}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div className="p-3 border-b border-gray-100">
        <div className="relative">
          <FiSearch className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Chat Lists */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {loadingChats ? (
          <div className="p-6 text-center text-gray-500 text-sm">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading conversations...
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="p-6 text-center text-gray-400 text-sm">
            {searchQuery ? "No conversations match search" : "No active chats found"}
            <p className="text-xs text-gray-400 mt-1">
              {!searchQuery && "Chats appear once appointments are approved."}
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filteredChats.map((chat) => {
              const recipient = getRecipient(chat);
              const isActive = activeChat?._id === chat._id;
              const lastMsgText = chat.lastMessage?.text || "No messages yet";
              const lastMsgTime = chat.lastMessage?.createdAt || chat.updatedAt;

              return (
                <button
                  key={chat._id}
                  onClick={() => setActiveChat(chat)}
                  className={`w-full flex items-start space-x-3 p-3 rounded-xl transition-all text-left ${
                    isActive
                      ? "bg-gradient-to-r from-purple-50 to-blue-50 border-l-4 border-purple-600 pl-2 shadow-sm"
                      : "hover:bg-gray-50"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getRandomColor(
                      recipient.name
                    )} flex items-center justify-center text-white font-bold text-base shadow-sm flex-shrink-0`}
                  >
                    {getInitials(recipient.name)}
                  </div>

                  {/* Chat Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {recipient.name}
                      </p>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {formatTime(lastMsgTime)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                        {recipient.role}
                      </span>
                    </div>

                    <p className={`text-xs mt-1 truncate ${isActive ? "text-gray-700 font-medium" : "text-gray-400"}`}>
                      {lastMsgText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 justify-center">
          <FiActivity className="w-3.5 h-3.5 text-purple-600" />
          <span>Active mentorship workspace</span>
        </div>
      </div>
    </div>
  );
};

export default UserList;