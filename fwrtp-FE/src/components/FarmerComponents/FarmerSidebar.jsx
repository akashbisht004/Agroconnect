import {
  Menu,
  X,
  LogOut,
  UserCheck,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Package2,
  MessageCircleReply,
} from "lucide-react";

function FarmerSidebar({ activeSection, setActiveSection, onLogout, setSidebarOpen, sidebarOpen }) {
 
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Auction Products", icon: Package },
    { id: "listings", label:"Direct Listings",icon: Package2 },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "resetpassword", label: "Reset Password", icon: UserCheck },
    { id: "feedbacks" , label: "Feedbacks", icon: MessageCircleReply}
  ];

  return (
    <aside
      className={`bg-lime-50 border-r border-lime-100 transition-all duration-300 fixed left-0 top-0 h-screen ${
        sidebarOpen ? "w-64" : "w-20"
      } flex flex-col z-40`}
    >

      <div className="h-16 flex items-center justify-between px-4 border-b border-lime-200">
        {sidebarOpen && (
          <span className="text-xl font-bold pl-5 text-lime-700">
            Farmer Portal
          </span>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-lime-100 rounded-lg cursor-pointer transition"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5 text-lime-700" />
          ) : (
            <Menu className="w-5 h-5 text-lime-700" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 cursor-pointer rounded-lg transition ${
                activeSection === item.id
                  ? "bg-lime-600 text-white shadow-md"
                  : "text-lime-700 hover:bg-lime-100"
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-lime-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 cursor-pointer rounded-lg text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {sidebarOpen && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default FarmerSidebar;