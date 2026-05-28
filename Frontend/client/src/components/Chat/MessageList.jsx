import React from "react";
import { formatDistanceToNow } from "date-fns";

const MessageList = ({ messages, currentUser, messagesEndRef }) => {
  const formatTime = (timestamp) => {
    try {
      if (!timestamp) return "Just now";
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return "Just now";
    }
  };

  const getSenderName = (message) => {
    return message.sender?.name || "User";
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-gray-50">
      {messages.length === 0 ? (
        <div className="h-full flex items-center justify-center text-gray-400 text-sm italic">
          No messages yet. Send a note to start the conversation!
        </div>
      ) : (
        messages.map((message, index) => {
          const senderId = message.sender?._id || message.sender;
          const isOwnMessage = senderId?.toString() === currentUser.id?.toString();

          return (
            <div
              key={message._id || index}
              className={`flex ${
                isOwnMessage ? "justify-end" : "justify-start"
              } animate-fade-in`}
            >
              <div
                className={`max-w-[70%] ${
                  isOwnMessage ? "items-end" : "items-start"
                } flex flex-col`}
              >
                {/* Sender name for received messages */}
                {!isOwnMessage && (
                  <span className="text-[10px] font-semibold text-purple-600 mb-1 ml-2">
                    {getSenderName(message)}
                  </span>
                )}

                {/* Message bubble */}
                <div
                  className={`px-4 py-2 rounded-2xl shadow-sm ${
                    isOwnMessage
                      ? "bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-br-none"
                      : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                  }`}
                >
                  <p className="text-sm break-words whitespace-pre-wrap">
                    {message.text}
                  </p>
                </div>

                {/* Time */}
                <span
                  className={`text-[9px] text-gray-400 mt-1 ${
                    isOwnMessage ? "mr-1" : "ml-1"
                  }`}
                >
                  {formatTime(message.createdAt)}
                </span>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;