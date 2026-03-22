import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket";
import api from "../api/axios";
import toast from "react-hot-toast";
import Sidebar from "../components/Sidebar";
import MessageBubble from "../components/MessageBubble";
import TypingIndicator from "../components/TypingIndicator";
import MessageInput from "../components/MessageInput";

export default function Chat() {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();

  const [room, setRoomState] = useState("general");
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [dmUser, setDmUser] = useState(null);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const getDMRoom = (userA, userB) =>
    [userA, userB].sort().join("_dm_");

  const setRoom = (newRoom) => {
    socket.emit("leave_room", { room, username: user.username });
    setRoomState(newRoom);
    setMessages([]);
    setOnlineUsers([]);
    setReplyTo(null);
    setDmUser(null);
  };

  const handleDMSelect = (selectedUser) => {
    const dmRoom = getDMRoom(user.username, selectedUser);
    setDmUser(selectedUser);
    socket.emit("leave_room", { room, username: user.username });
    setRoomState(dmRoom);
    setMessages([]);
    setOnlineUsers([]);
    setReplyTo(null);
    socket.emit("join_dm", { dmRoom, username: user.username });
  };

  useEffect(() => {
    if (!dmUser) {
      socket.emit("join_room", { room, username: user.username });
    }

    api.get(`/messages/${room}`).then(({ data }) => setMessages(data));

    socket.on("receive_message", (msg) => {
      setMessages(prev => [...prev, msg]);
      if (msg.sender !== user.username) {
        toast(`${msg.sender}: ${msg.content}`, { icon: "💬" });
      }
    });

    socket.on("message_deleted", ({ messageId, content }) => {
      setMessages(prev =>
        prev.map(m => m._id === messageId
          ? { ...m, deleted: true, content }
          : m
        )
      );
    });

    socket.on("room_users", (users) => setOnlineUsers(users));
    socket.on("typing", ({ username }) => setTypingUser(username));
    socket.on("stop_typing", () => setTypingUser(null));

    return () => {
      socket.off("receive_message");
      socket.off("message_deleted");
      socket.off("room_users");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, [room]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  const handleSend = (content, replyTo) => {
    socket.emit("send_message", {
      room,
      sender: user.username,
      content,
      replyTo: replyTo || null,
      isDM: !!dmUser
    });
    socket.emit("stop_typing", { room });
  };

  const handleDelete = (messageId) => {
    socket.emit("delete_message", {
      messageId,
      room,
      username: user.username
    });
  };

  const handleTyping = () => {
    socket.emit("typing", { room, username: user.username });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stop_typing", { room });
    }, 1000);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-800 text-white overflow-hidden">

      <Sidebar
        currentRoom={room}
        setRoom={setRoom}
        onlineUsers={onlineUsers}
        username={user.username}
        logout={handleLogout}
        onDMSelect={handleDMSelect}
      />

      <div className="flex flex-col flex-1">

        {/* Header */}
        <div className="px-6 py-4 bg-gray-800 border-b border-gray-700 font-semibold text-lg flex items-center gap-3">
          {dmUser && (
            <button
              onClick={() => setRoom("general")}
              className="text-gray-400 hover:text-white transition text-sm">
              ←
            </button>
          )}
          {dmUser ? (
            <div className="flex items-center gap-2">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${dmUser}`}
                className="w-8 h-8 rounded-full bg-gray-700"
              />
              <span>💬 {dmUser}</span>
            </div>
          ) : (
            <span># {room}</span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.length === 0 && (
            <p className="text-gray-500 text-center mt-10">
              {dmUser
                ? `Start a conversation with ${dmUser} 👋`
                : "No messages yet. Say hello! 👋"}
            </p>
          )}
          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              msg={msg}
              isOwn={msg.sender === user.username}
              onReply={(msg) => setReplyTo(msg)}
              onDelete={handleDelete}
            />
          ))}
          <TypingIndicator typingUser={typingUser} />
          <div ref={bottomRef} />
        </div>

        {/* Message Input */}
        <MessageInput
          onSend={handleSend}
          onTyping={handleTyping}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />

      </div>
    </div>
  );
}