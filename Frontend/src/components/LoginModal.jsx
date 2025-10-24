// LoginModal.js
import React from "react";
import { useAuth } from "../context/AuthContext";

export default function LoginModal({ onClose }) {
  const { signInWithGoogle, signInWithGithub } = useAuth();

  async function handleGithub() {
    try {
      await signInWithGithub();
      onClose();
    } catch (e) {
      console.error(e);
      alert("GitHub login failed: " + e.message);
    }
  }

  async function handleGoogle() {
    try {
      await signInWithGoogle();
      onClose();
    } catch (e) {
      console.error(e);
      alert("Google login failed: " + e.message);
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
      <div className="bg-white p-6 rounded-lg w-96 shadow-lg flex flex-col items-center">
        <h3 className="text-2xl font-bold mb-2">Sign in</h3>
        <p className="text-gray-600 mb-4 text-center">Choose an account to continue</p>
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleGithub}
            className="w-full py-2 px-4 rounded-md border border-gray-800 hover:bg-gray-100 transition"
          >
            Sign in with GitHub
          </button>
          <button
            onClick={handleGoogle}
            className="w-full py-2 px-4 rounded-md border border-gray-800 hover:bg-gray-100 transition"
          >
            Sign in with Google
          </button>
          <button
            onClick={() => alert("Email signin not implemented")}
            className="w-full py-2 px-4 rounded-md border border-gray-800 hover:bg-gray-100 transition"
          >
            Sign in with Email
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-4 text-sm text-gray-500 hover:text-gray-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}
