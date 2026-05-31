import React, { useRef, useEffect } from "react";
import { useChat } from "../../hooks/useChat";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import UserList from "./UserList";
import ChatHeader from "./ChatHeader";
import { FiMessageSquare, FiBookOpen } from "react-icons/fi";

const ChatContainer = ({ currentUser }) => {
  const {
    chats,
    activeChat,
    setActiveChat,
    messages,
    sendMessage,
    handleTyping,
    isConnected,
    typingUser,
    loadingChats,
    loadingMessages,
    endSession,
  } = useChat(currentUser);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-full bg-gray-50 overflow-hidden">
      {/* Chats Sidebar */}
      <UserList
        chats={chats}
        activeChat={activeChat}
        setActiveChat={setActiveChat}
        currentUser={currentUser}
        isConnected={isConnected}
        loadingChats={loadingChats}
      />

      {/* Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-gray-50 overflow-hidden">
        {activeChat ? (
          <>
            <ChatHeader
              activeChat={activeChat}
              currentUser={currentUser}
              isConnected={isConnected}
              typingUser={typingUser}
              onEndSession={endSession}
            />

            {loadingMessages ? (
              <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm font-medium text-gray-500">Loading history...</p>
                </div>
              </div>
            ) : (
              <MessageList
                messages={messages}
                currentUser={currentUser}
                messagesEndRef={messagesEndRef}
              />
            )}

            <MessageInput
              onSendMessage={sendMessage}
              onTyping={handleTyping}
              disabled={activeChat?.appointment?.status === "completed"}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20 mb-6 animate-bounce">
              <FiMessageSquare className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome back, {currentUser.name}!
            </h2>
            <p className="text-gray-500 max-w-md mb-6">
              Select a conversation from the sidebar to message your student or teacher. You can discuss subject topics, schedules, or queries in real time.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-100 rounded-2xl text-sm font-medium text-purple-700">
              <FiBookOpen className="w-4 h-4" />
              Mentorship sessions are automatically synced here
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatContainer;