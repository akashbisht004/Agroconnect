import { useState, useEffect } from "react";
import ResetPassword from "../components/ResetPassword";
import { useNavigate } from "react-router-dom";
import FarmerSidebar from "../components/FarmerComponents/FarmerSidebar";
import DashboardAnalytics from "../components/FarmerComponents/DashboardAnalytics";
import ProductsSection from "../components/FarmerComponents/ProductsSection";
import FarmerOrdersSection from "../components/FarmerComponents/OrdersSection";
import ListingsSection from "../components/FarmerComponents/FarmerListings";
import NotificationsSection from "../components/NotificationSection";
import { Bell } from "lucide-react";
import { api } from "../lib/api";
import ConfirmDialog from "../components/ConfirmDialog";
import FeedbackSection from "../components/FarmerComponents/FeedbackSection";
import Swal from "sweetalert2";
import FAQChatWidget from "../components/Chatbot";

function FarmerPage() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);

  const getNotifications = async () => {
    const response = await api.get("/farmer/notifications/getAll");
    if (response.data.success) {
      // console.log(response);
      setNotifications(response.data.data.content);
    }
  };

  const markRead = async (id) => {
    const response = await api.get(`/farmer/notifications/${id}`);
    if (response.data.success) {
      Swal.fire({
        icon: "success",
        title: "Done",
        text: "Message read successfully",
      });
      getNotifications();
    }
  };

  function findUnread() {
    return notifications.filter((x) => !x.seen).length;
  }

  useEffect(() => {
    console.log("notification call");
    getNotifications();
  }, [activeSection]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardAnalytics onNavigate={setActiveSection} />;
      case "resetpassword":
        return <ResetPassword />;
      case "products":
        return (
          <ProductsSection
            isSidebarOpen={sidebarOpen}
            onNavigate={setActiveSection}
          />
        );
      case "listings":
        return <ListingsSection sidebarOpen={sidebarOpen} />;
      case "orders":
        return <FarmerOrdersSection sidebarOpen={sidebarOpen} />;
      case "notifications":
        return (
          <NotificationsSection
            notifications={notifications}
            markRead={markRead}
          />
        );
      case "feedbacks":
        return <FeedbackSection isSidebarOpen={sidebarOpen} />;

      default:
        return <DashboardAnalytics onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">

      <FarmerSidebar
        setActiveSection={setActiveSection}
        activeSection={activeSection}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 shadow-sm">
          <div className="w-full flex justify-center">
            <h1 className="text-2xl font-bold text-lime-700">Agroconnect</h1>
          </div>
          <div className="relative mx-1 flex items-center">
            <button
              className="flex cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition"
              onClick={() => setActiveSection("notifications")}
            >
              <Bell className="hover:text-amber-700" />
            </button>
            {findUnread() > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[18px] flex items-center justify-center">
                {findUnread()}
              </span>
            )}
          </div>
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
      <FAQChatWidget role="farmer" />
    </div>
  );
}

export default FarmerPage;
