import { useNavigate } from "react-router-dom";

const ROOMS = ["general", "tech", "random", "gaming"];

export default function Sidebar({ currentRoom, setRoom, onlineUsers, username, logout, onDMSelect }) {
  const navigate = useNavigate();

  return (
    <div className="w-64 bg-gray-900 flex flex-col p-4 gap-6 h-screen overflow-y-auto">

      {/* App Title */}
      <div className="text-white font-bold text-xl px-2 pt-2">
        💬 ChatApp
      </div>

      {/* Rooms */}
      <div>
        <h2 className="text-gray-400 text-xs uppercase font-bold mb-2 px-2">
          Rooms
        </h2>
        {ROOMS.map(room => (
          <button key={room} onClick={() => setRoom(room)}
            className={`w-full text-left px-3 py-2 rounded-lg capitalize mb-1 transition
              ${currentRoom === room
                ? "bg-indigo-600 text-white"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}>
            # {room}
          </button>
        ))}
      </div>

      {/* Online Users - click to DM */}
      <div>
        <h2 className="text-gray-400 text-xs uppercase font-bold mb-2 px-2">
          Online — {onlineUsers.length}
        </h2>
        {onlineUsers.map(u => (
          u !== username && (
            <button
              key={u}
              onClick={() => onDMSelect(u)}
              className="w-full flex items-center gap-2 px-3 py-1 hover:bg-gray-800 rounded-lg transition">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u}`}
                className="w-6 h-6 rounded-full bg-gray-700"
              />
              <span className="text-gray-300 text-sm">{u}</span>
              <span className="w-2 h-2 bg-green-400 rounded-full ml-auto" />
            </button>
          )
        ))}
      </div>

      {/* Bottom — current user */}
      <div className="mt-auto flex flex-col gap-2">
        <button
          onClick={() => navigate(`/profile/${username}`)}
          className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
            className="w-8 h-8 rounded-full bg-gray-700"
          />
          <span className="text-white text-sm font-medium flex-1 text-left">
            {username}
          </span>
          <span className="text-gray-400 text-xs">👤</span>
        </button>
        <button
          onClick={logout}
          className="w-full py-2 text-gray-400 hover:text-red-400 text-sm transition">
          Logout
        </button>
      </div>

    </div>
  );
}