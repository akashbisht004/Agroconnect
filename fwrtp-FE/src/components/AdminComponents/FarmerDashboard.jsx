import { UserCheck, Users, Store, ShoppingBag, TrendingUp } from "lucide-react";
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
  LineChart,
  Line,
} from "recharts";

function Dashboard({ onNavigate, stats }) {
  const statistics = [
    {
      id: "verification",
      title: "Verification Requests",
      count: stats.unverifiedUsers || 0,
      icon: UserCheck,
      color: "bg-yellow-500",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
    {
      id: "farmers",
      title: "Total Farmers",
      count: stats.totalFarmers || 0,
      icon: Users,
      color: "bg-lime-500",
      bgColor: "bg-lime-50",
      textColor: "text-lime-700",
    },
    {
      id: "retailers",
      title: "Total Retailers",
      count: stats.totalRetailers || 0,
      icon: Store,
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      title: "Total Orders",
      count: stats.totalOrders || 0,
      icon: ShoppingBag,
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      title: "Active Users",
      count: stats.verifiedUsers || 0,
      icon: TrendingUp,
      color: "bg-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
  ];

  const userDistData = [
    { name: "Farmers", value: stats.totalFarmers || 0, color: "#84cc16" },
    { name: "Retailers", value: stats.totalRetailers || 0, color: "#3b82f6" },
  ];

  const verifyData = [
    { name: "Verified", value: stats.verifiedUsers || 0, color: "#22c55e" },
    { name: "Unverified", value: stats.unverifiedUsers || 0, color: "#eab308" },
  ];

  const barData = [
    { category: "Farmers", count: stats.totalFarmers || 0 },
    { category: "Retailers", count: stats.totalRetailers || 0 },
  ];

  const CustomTip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">{payload[0].name}</p>
          <p className="text-sm text-gray-600">
            Count: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const RADIAN = Math.PI / 180;

  const customLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="font-bold text-sm"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8">
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
        {statistics.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              onClick={() => stat.id && onNavigate(stat.id)}
              className={`${
                stat.bgColor
              } rounded-xl p-6 border-2 border-transparent hover:border-lime-200 transition-all duration-300 ${
                stat.id
                  ? "cursor-pointer hover:shadow-lg transform hover:-translate-y-1"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className={`text-xl font-bold ${stat.textColor} mb-2`}>
                {stat.title}
              </h3>
              <p className="text-3xl font-bold text-gray-900">{stat.count}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            User Type Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userDistData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={customLabel}
                outerRadius={100}
                dataKey="value"
              >
                {userDistData.map((e, i) => (
                  <Cell key={`c-${i}`} fill={e.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-4">User Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={verifyData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={customLabel}
                outerRadius={100}
                dataKey="value"
              >
                {verifyData.map((e, i) => (
                  <Cell key={`c-${i}`} fill={e.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
