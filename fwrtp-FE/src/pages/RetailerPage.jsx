import { useEffect, useState } from "react";
import {
  Menu,
  X,
  LogOut,
  UserCheck,
  LayoutDashboard,
  Package,
  IndianRupee,
  ShoppingBag,
  Package2Icon,
  Bell,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ResetPassword from "../components/ResetPassword";
import RetailerDashboardAnalytics from "../components/RetailerComponents/DashboardAnalytics";
import ProductsSection from "../components/RetailerComponents/ProductsSection";
import BidsSection from "../components/RetailerComponents/BidsSection";
import RetailerOrdersSection from "../components/RetailerComponents/RetailerOrdersSection";
import Listings from "../components/RetailerComponents/Listings";
import { api } from "../lib/api";
import NotificationsSection from "../components/NotificationSection";
import ConfirmDialog from "../components/ConfirmDialog";
import Swal from "sweetalert2";
import FAQChatWidget from "../components/Chatbot";

function RetailerPage() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const getNotifications = async () => {
    const response = await api.get("/retailer/notifications/getAll");
    if (response.data.success) {
      // console.log(response);
      setNotifications(response.data.data.content);
    }
  };

  const markRead = async (id) => {
    const response = await api.get(`/retailer/notifications/${id}`);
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
    <div>Retialers dashboard</div>;
    switch (activeSection) {
      case "dashboard":
        return <RetailerDashboardAnalytics onNavigate={setActiveSection} />;
      case "resetpasword":
        return <ResetPassword />;
      case "products":
        return (
          <ProductsSection
            onNavigate={setActiveSection}
            sidebarOpen={sidebarOpen}
          />
        );
      case "bids":
        return <BidsSection sidebarOpen={sidebarOpen} />;
      case "directbuy":
        return (
          <Listings onNavigate={setActiveSection} sidebarOpen={sidebarOpen} />
        );
      case "orders":
        return <RetailerOrdersSection sidebarOpen={sidebarOpen} />;
      case "notifications":
        return (
          <NotificationsSection
            notifications={notifications}
            markRead={markRead}
          />
        );

      default:
        return <RetailerDashboardAnalytics onNavigate={setActiveSection} />;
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
            <span className="text-xl font-bold pl-5 text-lime-700">
              Retailer
            </span>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-lime-100  cursor-pointer rounded-lg transition"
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
            className={`w-full flex items-center cursor-pointer space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "dashboard"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Dashboard</span>}
          </button>

          <button
            onClick={() => setActiveSection("products")}
            className={`w-full flex items-center cursor-pointer  space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "products"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <Package className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Auction</span>}
          </button>

          <button
            onClick={() => setActiveSection("directbuy")}
            className={`w-full flex items-center cursor-pointer  space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "directbuy"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <Package2Icon className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Direct Buy</span>}
          </button>

          <button
            onClick={() => setActiveSection("bids")}
            className={`w-full flex items-center cursor-pointer  space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "bids"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <IndianRupee className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">My Bids</span>}
          </button>

          <button
            onClick={() => setActiveSection("orders")}
            className={`w-full flex items-center  cursor-pointer space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "orders"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">My Orders</span>}
          </button>

          <button
            onClick={() => setActiveSection("resetpasword")}
            className={`w-full flex items-center cursor-pointer  space-x-3 px-4 py-3 rounded-lg transition ${
              activeSection === "resetpassword"
                ? "bg-lime-600 text-white"
                : "text-lime-700 hover:bg-lime-100"
            }`}
          >
            <UserCheck className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Reset Password</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-lime-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center  cursor-pointer space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>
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
        <FAQChatWidget role="retailer" />
      </main>
    </div>
  );
}

export default RetailerPage;
