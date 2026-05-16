import { useState, useEffect } from "react";
import { Package, ShoppingBag, TrendingUp, User, Mail } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../../lib/api";

function DashboardAnalytics({ onNavigate }) {
  const [dashboardData, setDashboardData] = useState({
    farmerEmail: "",
    farmerName: "",
    totalProducts: 0,
    totalOrders: 0,
    totalEarnings: 0,
  });
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/farmer/orders");
      if (response.data.success) {
        // console.log(response.data);
        setOrders(response.data.data.content || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await api.get("/farmer/dashboard");
      // console.log(response.data);
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/farmer/products");

      if (response.data.success) {
        // console.log(response.data.data);
        setProducts(response.data.data.content || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchOrders();
    fetchProducts();
  }, []);

  const productStatusData = (() => {
    const biddingOpen = products.filter(
      (p) => p.status === "BIDDING_OPEN",
    ).length;
    const auction = orders.filter((o) => o.saleType === "AUCTION").length;
    const direct = orders.filter((o) => o.saleType === "DIRECT").length;
    const biddingClosed = products.filter(
      (p) => p.status === "BIDDING_CLOSED",
    ).length;
    const completed = products.filter((p) => p.status === "COMPLETED").length;

    const data = [];
    if (auction > 0)
      data.push({ name: "Aution Listings", value: auction, color: "#87CEEB" });
    if (direct > 0)
      data.push({ name: "Direct Listings", value: direct, color: "#ec4899" });
    if (biddingOpen > 0)
      data.push({ name: "Bidding Open", value: biddingOpen, color: "#10b981" });
    if (biddingClosed > 0)
      data.push({
        name: "Bidding Closed",
        value: biddingClosed,
        color: "#f59e0b",
      });
    if (completed > 0)
      data.push({ name: "Completed", value: completed, color: "#6366f1" });

    return data.length > 0
      ? data
      : [{ name: "No Products", value: 1, color: "#e5e7eb" }];
  })();

  const orderStatusData = (() => {
    const confirmed = orders.filter((o) => o.status === "CONFIRMED").length;
    const inProgress = orders.filter((o) => o.status === "IN_PROGRESS").length;
    const delivered = orders.filter((o) => o.status === "DELIVERED").length;
    const cancelled = orders.filter((o) => o.status === "CANCELLED").length;

    const data = [];
    if (confirmed > 0)
      data.push({ name: "Confirmed", value: confirmed, color: "#fbbf24" });
    if (inProgress > 0)
      data.push({ name: "In Progress", value: inProgress, color: "#3b82f6" });
    if (delivered > 0)
      data.push({ name: "Delivered", value: delivered, color: "#10b981" });
    if (cancelled > 0)
      data.push({ name: "Cancelled", value: cancelled, color: "#ef4444" });

    return data.length > 0
      ? data
      : [{ name: "No Orders", value: 1, color: "#e5e7eb" }];
  })();

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"];
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">
          Welcome back, {dashboardData.farmerName}!
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : (
        <>
          {/* Profile Card */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-4 rounded-full">
                <User className="w-8 h-8 text-black" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold">
                  {dashboardData.farmerName}
                </h3>
                <div className="flex items-center space-x-2 mt-1">
                  <Mail className="w-4 h-4" />
                  <p className="text-blue-100">{dashboardData.farmerEmail}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Products Card */}
            <div className="bg-gradient-to-br from-lime-500 to-lime-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lime-100 text-sm font-medium mb-1">
                    Total Products
                  </p>
                  <p className="text-4xl font-bold">
                    {dashboardData.totalProducts}
                  </p>
                  <p className="text-lime-100 text-xs mt-2">
                    Listed on platform
                  </p>
                </div>
                <Package className="w-16 h-16 text-lime-200 opacity-50" />
              </div>
            </div>

            {/* Total Orders Card */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">
                    Total Orders
                  </p>
                  <p className="text-4xl font-bold">
                    {dashboardData.totalOrders}
                  </p>
                  <p className="text-blue-100 text-xs mt-2">
                    Completed & active
                  </p>
                </div>
                <ShoppingBag className="w-16 h-16 text-blue-200 opacity-50" />
              </div>
            </div>

            {/* Total Earnings Card */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">
                    Total Earnings
                  </p>
                  <p className="text-4xl font-bold">
                    ₹{dashboardData.totalEarnings.toLocaleString()}
                  </p>
                  <p className="text-green-100 text-xs mt-2">
                    All time revenue
                  </p>
                </div>
                <TrendingUp className="w-16 h-16 text-green-200 opacity-50" />
              </div>
            </div>
          </div>

          {/* Charts Section - Replace Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Status Distribution Pie Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Order Status Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {orderStatusData.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-gray-600">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Product Status Distribution Pie Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Product Status Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={productStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {productStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {productStatusData.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-gray-600">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardAnalytics;
