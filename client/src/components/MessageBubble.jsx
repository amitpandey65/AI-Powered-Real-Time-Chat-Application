import { useState } from "react";

export default function MessageBubble({ msg, isOwn, onReply, onDelete }) {
  const [showActions, setShowActions] = useState(false);
  const isAI = msg.sender === "ChatBot AI 🤖";
  const avatar = isAI
    ? `https://api.dicebear.com/7.x/bottts/svg?seed=ai`
    : `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender}`;

  return (
    <div
      className={`flex items-end gap-2 mb-3 ${isOwn ? "flex-row-reverse" : ""}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <img src={avatar} className="w-8 h-8 rounded-full bg-gray-600 self-start mt-1" />

      <div className="flex flex-col max-w-xs">

        {/* Reply Preview */}
        {msg.replyTo?.content && (
          <div className="text-xs px-3 py-1 rounded-t-lg border-l-2 border-indigo-400 bg-gray-600 text-gray-300 mb-1">
            <span className="text-indigo-400 font-semibold">{msg.replyTo.sender}</span>
            <p className="truncate">{msg.replyTo.content}</p>
          </div>
        )}

        {/* Message Bubble */}
        <div className={`px-4 py-2 rounded-2xl text-sm
          ${isAI
            ? "bg-emerald-700 text-white rounded-bl-none border border-emerald-500"
            : isOwn
              ? "bg-indigo-600 text-white rounded-br-none"
              : "bg-gray-700 text-gray-100 rounded-bl-none"}
          ${msg.deleted ? "opacity-50 italic" : ""}`}>

          {/* Sender name */}
          {!isOwn && !msg.deleted && (
            <p className={`text-xs font-semibold mb-1
              ${isAI ? "text-emerald-300" : "text-indigo-400"}`}>
              {msg.sender}
            </p>
          )}

          <p className="whitespace-pre-wrap">{msg.content}</p>

          <p className={`text-xs mt-1
            ${isAI
              ? "text-emerald-300"
              : isOwn ? "text-indigo-300" : "text-gray-500"}`}>
            {new Date(msg.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit"
            })}
          </p>
        </div>

        {/* Action Buttons - not shown for AI messages */}
        {!msg.deleted && !isAI && showActions && (
          <div className={`flex gap-2 mt-1 ${isOwn ? "justify-end" : "justify-start"}`}>
            <button
              onClick={() => onReply({ sender: msg.sender, content: msg.content })}
              className="text-xs text-gray-400 hover:text-indigo-400 bg-gray-700 px-2 py-1 rounded-lg transition">
              ↩️ Reply
            </button>
            {isOwn && (
              <button
                onClick={() => onDelete(msg._id)}
                className="text-xs text-gray-400 hover:text-red-400 bg-gray-700 px-2 py-1 rounded-lg transition">
                🗑️ Delete
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}