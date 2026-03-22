import { useState, useRef, useEffect } from "react";
import EmojiPicker from "emoji-picker-react";

export default function MessageInput({ onSend, onTyping, replyTo, onCancelReply }) {
  const [input, setInput] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const inputRef = useRef(null);
  const pickerRef = useRef(null);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when replying
  useEffect(() => {
    if (replyTo) inputRef.current?.focus();
  }, [replyTo]);

  const handleEmojiClick = (emojiData) => {
    setInput(prev => prev + emojiData.emoji);
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  const handleChange = (e) => {
    setInput(e.target.value);
    onTyping();
  };

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input, replyTo);
    setInput("");
    onCancelReply();
  };

  return (
    <div className="px-6 py-4 border-t border-gray-700 relative">

      {/* Emoji Picker */}
      {showEmoji && (
        <div ref={pickerRef} className="absolute bottom-20 left-6 z-50">
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            theme="dark"
            height={400}
            width={320}
          />
        </div>
      )}

      {/* Reply Preview Banner */}
      {replyTo && (
        <div className="flex items-center justify-between bg-gray-700 rounded-lg px-4 py-2 mb-2 border-l-4 border-indigo-500">
          <div>
            <p className="text-indigo-400 text-xs font-semibold">
              Replying to {replyTo.sender}
            </p>
            <p className="text-gray-300 text-xs truncate">{replyTo.content}</p>
          </div>
          <button
            onClick={onCancelReply}
            className="text-gray-400 hover:text-red-400 transition text-lg ml-4">
            ✕
          </button>
        </div>
      )}

      <div className="flex gap-3 items-center">

        {/* Emoji Button */}
        <button
          onClick={() => setShowEmoji(!showEmoji)}
          className="text-2xl hover:scale-110 transition-transform">
          😊
        </button>

        {/* Input */}
        <input
          ref={inputRef}
          className="flex-1 bg-gray-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-400"
          placeholder={replyTo ? `Reply to ${replyTo.sender}...` : "Type a message..."}
          value={input}
          onChange={handleChange}
          onKeyDown={e => e.key === "Enter" && handleSend()}
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl font-semibold transition">
          Send
        </button>

      </div>
    </div>
  );
}