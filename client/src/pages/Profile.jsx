import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOwnProfile = user.username === username;

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ bio: "", status: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/users/${username}`).then(({ data }) => {
      setProfile(data);
      setForm({ bio: data.bio || "", status: data.status || "" });
    });
  }, [username]);

  const handleSave = async () => {
    try {
      setLoading(true);
      const { data } = await api.put(`/users/${username}`, form);
      setProfile(data);
      setEditing(false);
      toast.success("Profile updated! ✅");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <p className="text-gray-400">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl p-8 w-full max-w-md shadow-xl">

        {/* Back Button */}
        <button
          onClick={() => navigate("/chat")}
          className="text-gray-400 hover:text-white transition mb-6 text-sm flex items-center gap-1">
          ← Back to Chat
        </button>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
            className="w-24 h-24 rounded-full bg-gray-700 mb-3"
          />
          <h1 className="text-white text-2xl font-bold">{username}</h1>
          <p className="text-gray-400 text-sm">{profile.email}</p>
        </div>

        {/* Status */}
        <div className="mb-4">
          <label className="text-gray-400 text-xs uppercase font-bold mb-1 block">
            Status
          </label>
          {editing ? (
            <input
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
              className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          ) : (
            <p className="text-gray-300 bg-gray-700 rounded-lg px-4 py-2">
              {profile.status || "No status set"}
            </p>
          )}
        </div>

        {/* Bio */}
        <div className="mb-6">
          <label className="text-gray-400 text-xs uppercase font-bold mb-1 block">
            Bio
          </label>
          {editing ? (
            <textarea
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              rows={3}
              className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          ) : (
            <p className="text-gray-300 bg-gray-700 rounded-lg px-4 py-2 min-h-16">
              {profile.bio || "No bio yet"}
            </p>
          )}
        </div>

        {/* Member Since */}
        <p className="text-gray-500 text-xs text-center mb-6">
          Member since {new Date(profile.createdAt).toLocaleDateString()}
        </p>

        {/* Buttons — only show on own profile */}
        {isOwnProfile && (
          <div className="flex gap-3">
            {editing ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2 rounded-lg font-semibold transition">
                  {loading ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg font-semibold transition">
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-semibold transition">
                ✏️ Edit Profile
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}