import { useEffect, useState } from "react";
import {
  Menu,
  X,
  LogOut,
  UserCheck,
  Users,
  Store,
  LayoutDashboard,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import VerificationRequests from "../components/AdminComponents/VerificationRequest";
import FarmersList from "../components/AdminComponents/FarmerList";
import RetailerList from "../components/AdminComponents/RetailerList";
import Dashboard from "../components/AdminComponents/FarmerDashboard";
import ConfirmDialog from "../components/ConfirmDialog";

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [stats, setStats] = useState([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const navigate = useNavigate();

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const getAllStats = async () => {
    const response = await api.get("admin/stats");
    if (response.data.success) {
      setStats(response.data.data);
    }
  };

  const refreshAllData = async () => {
    await getAllStats();
  };

  useEffect(() => {
    console.log("Page reload");
    refreshAllData();
  }, []);

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard onNavigate={setActiveSection} stats={stats} />;
      case "verification":
        return <VerificationRequests sidebarOpen={sidebarOpen} />;
      case "farmers":
        return <FarmersList sidebarOpen={sidebarOpen} />;
      case "retailers":
        return <RetailerList sidebarOpen={sidebarOpen} />;
      default:
        return <Dashboard onNavigate={setActiveSection} stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">

      <aside
        className={`bg-lime-50 border-r border-lime-100 transition-all duration-300 fixed left-0 top-0 h-screen ${
          sidebarOpen ? "w-64" : "w-20"
        } flex flex-col`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-lime-200">
          {sidebarOpen && (
            <span className="text-xl font-bold pl-5 text-lime-700">Admin</span>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-lime-100 cursor-pointer rounded-lg transition"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5 text-lime-700" />
            ) : (
              <Menu className="w-5 h-5 text-lime-700" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`w-full flex items-center space-x-3 px-4 cursor-pointer py-3 rounded-lg transition ${
              activeSection === "dashboard"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Dashboard</span>}
          </button>

          <button
            onClick={() => setActiveSection("verification")}
            className={`w-full flex items-center space-x-3 px-4  cursor-pointer py-3 rounded-lg transition ${
              activeSection === "verification"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <UserCheck className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Verification</span>}
          </button>

          <button
            onClick={() => setActiveSection("farmers")}
            className={`w-full flex items-center space-x-3 px-4  cursor-pointer py-3 rounded-lg transition ${
              activeSection === "farmers"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <Users className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Farmers</span>}
          </button>

          <button
            onClick={() => setActiveSection("retailers")}
            className={`w-full flex items-center space-x-3 px-4  cursor-pointer py-3 rounded-lg transition ${
              activeSection === "retailers"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <Store className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Retailers</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-lime-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3  cursor-pointer rounded-lg text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 transition-all duration-100 ${sidebarOpen ? "ml-64" : "ml-20"}`}
      >
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-center px-8 shadow-sm">
          <h1 className="text-2xl font-bold text-lime-700">Farmify</h1>
        </header>

        <ConfirmDialog
          open={showLogoutConfirm}
          title="Logout"
          message="Are you sure you want to logout?"
          confirmText="Logout"
          cancelText="Cancel"
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />

        <div className="p-8">{renderContent()}</div>
      </main>
    </div>
  );
}
