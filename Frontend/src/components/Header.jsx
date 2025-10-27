// Header.js
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Github, ArrowRight } from "lucide-react";
import LoginModal from "./LoginModal";

export default function Header() {
  const { user, signOut } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  return (
  <header className="relative z-10 flex items-center justify-between px-6 py-2 border-b-2 border-white bg-gray-950">
    {/* Polka dot overlay */}
    <div className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.4)_1px,_transparent_1px)] bg-[length:20px_20px] pointer-events-none" />

    {/* Left: Logo */}
    <div className="flex items-center space-x-2">
        <Github className="w-6 h-6 text-blue-400" />
        <h1 className="text-xl font-bold text-white">gitXplain</h1>
      </div>
      <div className="flex w-full max-w-xl bg-black/50 border border-gray-700 rounded-2xl p-2 shadow-[6px_6px_0px_black]">
          <input
            type="text"
            placeholder="Enter GitHub repo URL..."
            className="flex-1 bg-transparent px-3 py-2 text-gray-200 outline-none"
          />
          <button className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all duration-200">
            Cook <ArrowRight size={18} />
          </button>
        </div>

    {/* Right: User/Login + Buttons */}
    <div className="relative z-10 flex items-center gap-4">
      {!user ? (
        <button
          onClick={() => setShowLogin(true)}
          className="px-3 py-2 rounded-md border border-gray-900 bg-white hover:bg-gray-100 transition"
        >
          Login
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <img
            src={user.photoURL || "/default-avatar.png"}
            alt="avatar"
            className="w-8 h-8 rounded-full"
          />
          <span className="text-white">
            {user.provider?.includes("github")
              ? user.githubLogin || user.displayName
              : user.displayName || user.email}
          </span>
          <button
            onClick={signOut}
            className="ml-3 px-2 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white transition"
          >
            Logout
          </button>
        </div>
      )}

      <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl shadow-[4px_4px_0px_black] transition-all duration-200">
        Get Started
      </button>
      <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-xl shadow-[4px_4px_0px_black] transition-all duration-200">
        Support
      </button>
    </div>

    {/* Login modal */}
    {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
  </header>
);

}
