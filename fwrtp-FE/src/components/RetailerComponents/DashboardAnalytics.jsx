import { useState, useEffect } from "react";
import {
  ShoppingBag,
  CheckCircle,
  Gavel,
  User,
  Mail,
  Clock,
} from "lucide-react";
import { api } from "../../lib/api";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function RetailerDashboardAnalytics({ onNavigate }) {
  const [dashboardData, setDashboardData] = useState({
    retailerName: "",
    retailerEmail: "",
    totalOrders: 0,
    completedOrders: 0,
    activeBid: 0,
  });
  const [loading, setLoading] = useState(false);
  const [bids, setBids] = useState([]);
  const [orders, setOrders] = useState([]);

  const fetchBids = async () => {
    try {
      const response = await api.get("/retailer/allBids");
      // console.log(response.data);
      setBids(response.data.data || []);
    } catch (error) {
      console.error("Error fetching bids:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/retailer/orders/getAll");
      if (response.data.success) {
        // console.log(response.data);
        setOrders(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const bidStatusData = (() => {
    const placed = bids.filter((b) => b.status === "PLACED").length;
    const win = bids.filter((b) => b.status === "WINNER").length;
    const rejected = bids.filter((b) => b.status === "LOST").length;

    const data = [];
    if (placed > 0)
      data.push({ name: "Placed", value: placed, color: "#3b82f6" });
    if (win > 0) data.push({ name: "Won", value: win, color: "#10b981" });
    if (rejected > 0)
      data.push({ name: "Loss", value: rejected, color: "#ef4444" });

    return data.length > 0
      ? data
      : [{ name: "No Bids", value: 1, color: "#e5e7eb" }];
  })();

  const orderStatusData = (() => {
    const direct = orders.filter((o) => o.saleType === "DIRECT").length;
    const auction = orders.filter((o) => o.saleType === "AUCTION").length;
    const delivered = orders.filter((o) => o.status === "DELIVERED").length;

    const data = [];
    if (direct > 0)
      data.push({ name: "Direct Purchases", value: direct, color: "#fbbf24" });
    if (auction > 0)
      data.push({
        name: "Auction Purchases",
        value: auction,
        color: "#3b82f6",
      });
    if (delivered > 0)
      data.push({ name: "Delivered", value: delivered, color: "#10b981" });
    // if (cancelled > 0)
    //   data.push({ name: "Cancelled", value: cancelled, color: "#ef4444" });

    return data.length > 0
      ? data
      : [{ name: "No Orders", value: 1, color: "#e5e7eb" }];
  })();

  const paymentStatusData = (() => {
    const pending = orders.filter((o) => o.paymentStatus === "PENDING").length;
    const success = orders.filter((o) => o.paymentStatus === "SUCCESS").length;
    const failed = orders.filter((o) => o.paymentStatus === "FAILED").length;

    const data = [];
    if (pending > 0)
      data.push({ name: "Pending", value: pending, color: "#fbbf24" });
    if (success > 0)
      data.push({ name: "Success", value: success, color: "#10b981" });
    if (failed > 0)
      data.push({ name: "Failed", value: failed, color: "#ef4444" });

    return data.length > 0
      ? data
      : [{ name: "No Payments", value: 1, color: "#e5e7eb" }];
  })();

  const topBidProducts = bids
    .sort((a, b) => b.bidAmount - a.bidAmount)
    .slice(0, 5)
    .map((b) => ({
      name: b.product.name.charAt(0).toUpperCase() + b.product.name.slice(1),
      amount: b.bidAmount,
    }));

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get("/retailer/dashboard");
      // console.log(response.data);
      if (response.data.success) {
        setDashboardData(response.data.data);
      } else throw new Error(response.data.message);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      setDashboardData({
        retailerName: "",
        retailerEmail: "",
        totalOrders: 0,
        completedOrders: 0,
        activeBid: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchBids();
    fetchOrders();
  }, []);

  const pendingOrders =
    dashboardData.totalOrders - dashboardData.completedOrders;

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">
          Welcome back, {dashboardData.retailerName}!
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className="bg-linear-to-r from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-4 rounded-full">
                <User className="w-8 h-8 text-black" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold">
                  {dashboardData.retailerName}
                </h3>
                <div className="flex items-center space-x-2 mt-1">
                  <Mail className="w-4 h-4" />
                  <p className="text-blue-100">{dashboardData.retailerEmail}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Total Orders Card */}
            <div className="bg-linear-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium mb-1">
                    Total Orders
                  </p>
                  <p className="text-4xl font-bold">
                    {dashboardData.totalOrders}
                  </p>
                  <p className="text-purple-100 text-xs mt-2">
                    All time purchases
                  </p>
                </div>
                <ShoppingBag className="w-16 h-16 text-purple-200 opacity-50" />
              </div>
            </div>

            {/* Completed Orders Card */}
            <div className="bg-linear-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">
                    Completed Orders
                  </p>
                  <p className="text-4xl font-bold">
                    {dashboardData.completedOrders}
                  </p>
                  <p className="text-green-100 text-xs mt-2">
                    Successfully delivered
                  </p>
                </div>
                <CheckCircle className="w-16 h-16 text-green-200 opacity-50" />
              </div>
            </div>

            {/* Pending Orders Card */}
            <div className="bg-linear-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium mb-1">
                    Pending Orders
                  </p>
                  <p className="text-4xl font-bold">{pendingOrders}</p>
                  <p className="text-orange-100 text-xs mt-2">In progress</p>
                </div>
                <Clock className="w-16 h-16 text-orange-200 opacity-50" />
              </div>
            </div>

            {/* Active Bids Card */}
            <div className="bg-linear-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">
                    Active Bids
                  </p>
                  <p className="text-4xl font-bold">
                    {dashboardData.activeBid}
                  </p>
                  <p className="text-blue-100 text-xs mt-2">
                    Awaiting response
                  </p>
                </div>
                <Gavel className="w-16 h-16 text-blue-200 opacity-50" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Bid Status Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={bidStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {bidStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {bidStatusData.map((item, index) => (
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
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Payment Status Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {paymentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {paymentStatusData.map((item, index) => (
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

            {topBidProducts.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  Highest Bid Products
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topBidProducts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => `₹${value.toLocaleString()}`}
                    />
                    <Legend />
                    <Bar dataKey="amount" fill="#3b82f6" name="Bid Amount (₹)">
                      {topBidProducts.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default RetailerDashboardAnalytics;
