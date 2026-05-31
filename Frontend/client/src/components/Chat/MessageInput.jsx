import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiSmile } from 'react-icons/fi';
import EmojiPicker from 'emoji-picker-react';

const MessageInput = ({ onSendMessage, onTyping, disabled }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef(null);
  const emojiButtonRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled) return;
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
      setShowEmojiPicker(false);
      
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTyping = () => {
    if (disabled) return;
    onTyping();
  };

  const onEmojiClick = (emojiObject) => {
    if (disabled) return;
    setMessage((prev) => prev + emojiObject.emoji);
    textareaRef.current?.focus();
  };

  return (
    <div className="bg-white border-t border-gray-200 p-4 relative">
      {showEmojiPicker && !disabled && (
        <div className="absolute bottom-20 right-4 z-10">
          <EmojiPicker onEmojiClick={onEmojiClick} />
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="flex items-end space-x-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="text-gray-500 hover:text-purple-600 transition-colors p-2 disabled:opacity-30 disabled:cursor-not-allowed"
          ref={emojiButtonRef}
        >
          <FiSmile className="w-6 h-6" />
        </button>
        
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          onKeyDown={handleTyping}
          disabled={disabled}
          placeholder={disabled ? "This session has been marked as completed." : "Type a message..."}
          className="flex-1 resize-none border-2 border-gray-200 rounded-2xl px-4 py-2 focus:outline-none focus:border-purple-500 transition-colors max-h-24 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
          rows="1"
        />
        
        <button
          type="submit"
          disabled={disabled || !message.trim()}
          className="bg-gradient-to-r from-purple-600 to-blue-500 text-white p-3 rounded-full hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <FiSend className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;