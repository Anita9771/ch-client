import { useState } from "react";
import axios from "../api/axios";
import { FiArrowRight, FiEye, FiEyeOff } from "react-icons/fi";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState({ text: "", isError: false });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      setMsg({ text: "Login successful!", isError: false });
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } catch (err) {
      setMsg({
        text: err.response?.data?.message || "Login failed",
        isError: true,
      });
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 mb-10 p-4 border rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Login</h2>
      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 border rounded"
          required
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 pr-10 border rounded"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded"
        >
          Login
        </button>
      </form>

      {msg.text && (
        <p
          className={`text-sm text-center mt-4 ${
            msg.isError ? "text-red-600" : "text-green-600"
          }`}
        >
          {msg.text}
        </p>
      )}

      {/* Add forgot password link */}
      <div className="text-right mt-2">
        <a href="/forgot-password" className="text-sm text-blue-600 underline">
          Forgot Password?
        </a>
      </div>

      <p className="my-10 text-center text-sm text-green-600">
        <a
          href="/admin/login"
          className="bg-white text-blue-600 px-6 py-4 font-medium text-center flex items-center justify-center"
        >
          Sign In as Admin <FiArrowRight className="ml-2" />
        </a>
      </p>
    </div>
  );
};

export default Login;
