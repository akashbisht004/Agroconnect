import { useState } from "react";
import { User, Lock, LogIn, AlertCircle, ChevronLeft, Eye,EyeOff } from "lucide-react";
import { api } from "../../lib/api";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [hidePassword, setHidePassword]=useState(true);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    if (!credentials.email || !credentials.password) {
      setError("Please enter both email and password");
      setLoading(false);
      return;
    }
    try {
      const response = await api.post("/auth/login", {
        email: credentials.email,
        password: credentials.password,
      });

      // console.log(response.data);
      if (response.data.success) {
        if (response.data.data.type == "ADMIN")
          navigate("/admin");
        else if (response.data.data.type == "Farmer")
          navigate("/farmer");
        else navigate("/retailer");
      } else {
        throw new Error(response.data.message);
      }
    } catch (err) {
      setError( "Invalid email or password");
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-lime-50 to-green-50 flex items-center justify-center p-4">
      {/* Back to Home Button - Outside main card */}
      <div className="absolute top-8 left-8">
        <button
          onClick={() => (window.location.href = "/")}
          className="flex items-center px-4 py-2 cursor-pointer bg-white text-gray-700 rounded-lg shadow-md hover:shadow-lg hover:text-lime-700 transition-all"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Back to Home
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">Login to your account</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 shrink-0 mt-0.5" />
            <span className="text-red-800 text-sm">{error}</span>
          </div>
        )}

        {/* Login Form */}
        <div className="space-y-6">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="email"
                value={credentials.email}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={hidePassword? "password":"text"}
                name="password"
                value={credentials.password}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setHidePassword(!hidePassword)}
                className="absolute inset-y-0 cursor-pointer right-0 pr-3 flex items-center"
              >
                {hidePassword ? (
                  <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                ) : (
                  <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className={`w-full flex items-center cursor-pointer justify-center px-6 py-3 rounded-lg font-medium transition-all ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-lime-600 hover:bg-lime-700 text-white"
            }`}
          >
            {loading ? (
              <span>Logging in...</span>
            ) : (
              <>
                <LogIn className="w-5 h-5 mr-2" />
                Login
              </>
            )}
          </button>
        </div>

        {/* Footer Links */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-sm">
            Don't have an account?{" "}
            <a
              href="/auth/signup"
              className="text-lime-600 hover:text-lime-700 font-medium"
            >
              Register here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
