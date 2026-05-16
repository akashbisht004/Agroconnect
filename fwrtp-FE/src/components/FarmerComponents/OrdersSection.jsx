import { useState, useEffect } from "react";
import {
  ShoppingBag,
  Package,
  User,
  Calendar,
  IndianRupee,
  MapPin,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  X,
  AlertCircle,
  Phone,
  Mail,
  TicketCheck,
} from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Pagination from "../Pagination";
import Swal from "sweetalert2";

function FarmerOrdersSection({ sidebarOpen }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });
  const [totalOrders, setTotalOrders] = useState([]);

  const fetchTotalOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/farmer/orders/getAll");
      if (response.data.success) {
        // console.log(response.data);
        setTotalOrders(response.data.data || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async (page = 0, size = 8) => {
    try {
      setLoading(true);
      const response = await api.get(
        `/farmer/orders?page=${page}&size=${size}`,
      );
      if (response.data.success) {
        // console.log(response.data.data);
        const pageResponse = response.data.data;
        setOrders(pageResponse.content || []);
        setPageData({
          page: pageResponse.page,
          size: pageResponse.size,
          totalElements: pageResponse.totalElements,
          totalPages: pageResponse.totalPages,
          last: pageResponse.last,
        });
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    fetchOrders(newPage, pageData.size);
  };

  const changeStatus = async (id) => {
    try {
      const response = await api.post(`farmer/orders/update/${id}`);
      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Order Delivered successfully",
        });
        fetchOrders();
        fetchTotalOrders();
      } else throw new Error(response.data);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchTotalOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case "DELIVERED":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "IN_PROGRESS":
        return <Truck className="w-5 h-5 text-blue-500" />;
      case "CONFIRMED":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case "CANCELLED":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      case "CONFIRMED":
        return "bg-yellow-100 text-yellow-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPaymentColor = (status) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      case "REFUNDED":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const filteredOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((order) => order.status === filterStatus);

  const stats = {
    total: totalOrders.length,
    confirmed: totalOrders.filter((o) => o.status === "CONFIRMED").length,
    inProgress: totalOrders.filter((o) => o.status === "IN_PROGRESS").length,
    delivered: totalOrders.filter((o) => o.status === "DELIVERED").length,
    totalRevenue:
      totalOrders
        .filter((o) => o.paymentStatus === "SUCCESS")
        .reduce((sum, o) => sum + o.finalAmount, 0) || 0,
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const handleDownloadInvoice = (order) => {
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Invoice #${order.id}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #84cc16; padding-bottom: 20px; }
          .company-name { font-size: 32px; font-weight: bold; color: #84cc16; margin-bottom: 5px; }
          .invoice-title { font-size: 24px; color: #666; margin-top: 10px; }
          .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info-box { width: 48%; }
          .info-label { font-weight: bold; color: #666; font-size: 12px; text-transform: uppercase; margin-bottom: 5px; }
          .info-value { font-size: 14px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin: 30px 0; }
          th { background-color: #84cc16; color: white; padding: 12px; text-align: left; font-size: 14px; }
          td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
          .total-section { text-align: right; margin-top: 30px; }
          .total-row { display: flex; justify-content: flex-end; margin-bottom: 10px; }
          .total-label { font-weight: bold; margin-right: 20px; min-width: 150px; }
          .total-value { min-width: 150px; text-align: right; }
          .grand-total { font-size: 20px; color: #84cc16; font-weight: bold; padding-top: 10px; border-top: 2px solid #84cc16; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #666; font-size: 12px; }
          .status-badge { display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 12px; font-weight: bold; }
          .status-delivered { background-color: #dcfce7; color: #166534; }
          .status-confirmed { background-color: #fef3c7; color: #92400e; }
          .status-inprogress { background-color: #dbeafe; color: #1e40af; }
          .payment-success { background-color: #dcfce7; color: #166534; }
          .payment-pending { background-color: #fef3c7; color: #92400e; }
        </style>
      </head>
      <body>
        
        <div class="header">
          <div class="company-name">FARMIFY</div>
          <div class="invoice-title">INVOICE</div>
        </div>

        <div class="info-section" style="display: table; width: 100%;">
          <div class="info-box" style="display: table-cell; width: 50%; vertical-align: top;">
            <div class="info-label">Invoice Number</div>
            <div class="info-value">#INV-${order.id
              .toString()
              .padStart(6, "0")}</div>
            
            <div class="info-label">Invoice Date</div>
            <div class="info-value">${new Date(
              order.createdAt,
            ).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}</div>
            
            <div class="info-label">Order Status</div>
            <div class="info-value">
              <span class="status-badge status-${order.status
                .toLowerCase()
                .replace("_", "")}">${order.status.replace("_", " ")}</span>
            </div>
          </div>
          
          <div class="info-box" style="display: table-cell; width: 50%; vertical-align: top;">
            <div class="info-label">Bill To</div>
            <div class="info-value">
              <strong>${order.retailer.name}</strong><br>
              ${order.retailer.email}<br>
              ${order.retailer.phone}
            </div>
          </div>
        </div>

        <div class="info-section" style="display: table; width: 100%; margin-top: 20px;">
          <div class="info-box" style="display: table-cell; width: 100%;">
            <div class="info-label">Pickup Address</div>
            <div class="info-value">${
              order.product?.address || order.listing?.address
            }</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Product Description</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${
                order.product?.name || order.listing?.name
              }</strong></td>
              <td>${order.product?.quantity || order.quantity} kg</td>
              <td>₹${order.winningBid?.bidAmount || order.listing?.price}</td>
              <td>₹${order.finalAmount.toLocaleString("en-IN")}</td>
            </tr>
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-row">
            <div class="total-label">Subtotal:</div>
            <div class="total-value">₹${order.finalAmount.toLocaleString(
              "en-IN",
            )}</div>
          </div>
          <div class="total-row">
            <div class="total-label">Tax (0%):</div>
            <div class="total-value">₹0</div>
          </div>
          <div class="total-row grand-total">
            <div class="total-label">Total Amount:</div>
            <div class="total-value">₹${order.finalAmount.toLocaleString(
              "en-IN",
            )}</div>
          </div>
          <div class="total-row" style="margin-top: 15px;">
            <div class="total-label">Payment Status:</div>
            <div class="total-value">
              <span class="status-badge payment-${order.paymentStatus.toLowerCase()}">${
                order.paymentStatus
              }</span>
            </div>
          </div>
        </div>

        <div class="footer" style="padding-top: 200px;">
          <p><strong>Thank you for your business!</strong></p>
          <p>This is a computer-generated invoice and does not require a signature.</p>
          <p>For any queries, please contact us at support@farmify.com</p>
        </div>

        <script>
          // Auto-trigger print dialog after 2 seconds
          setTimeout(function() {
            window.print();
          }, 2000);
        </script>
      </body>
      </html>
    `;

    // Open invoice in new window
    const printWindow = window.open("", "_blank");
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">My Orders</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <ShoppingBag className="w-8 h-8 text-gray-500" />
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-sm text-gray-600">Confirmed</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.confirmed}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <Truck className="w-8 h-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.inProgress}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600">Delivered</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.delivered}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <IndianRupee className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600">Revenue</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{stats.totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
        <div className="flex space-x-2 overflow-x-auto">
          {["ALL", "CONFIRMED", "IN_PROGRESS", "DELIVERED", "CANCELLED"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-medium cursor-pointer whitespace-nowrap transition ${
                  filterStatus === status
                    ? "bg-lime-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status.replace("_", " ")}
              </button>
            ),
          )}
        </div>
      </div>

      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-lime-50">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">
                  Order Details
                </h3>
              </div>
              <button
                onClick={() => setShowOrderDetails(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Product Info with Image */}
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-3">
                  Product Information
                </h4>
                <div className="flex space-x-4">
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <ImageCarousel
                      images={
                        selectedOrder.product?.images ||
                        selectedOrder.listing?.images
                      }
                    />
                    <div>
                      <p className="text-sm text-gray-600">Product Name</p>
                      <p className="font-medium text-gray-800">
                        {selectedOrder.product?.name ||
                          selectedOrder.listing?.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Quantity Sold</p>
                      <p className="font-medium text-gray-800">
                        {selectedOrder.product?.quantity ||
                          selectedOrder?.quantity}{" "}
                        kg
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Price Per Unit</p>
                      <p className="font-medium text-gray-800">
                        ₹
                        {selectedOrder.winningBid?.bidAmount ||
                          selectedOrder.listing?.price}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Final Amount</p>
                      <p className="font-bold text-green-600 text-lg">
                        ₹{selectedOrder.finalAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-start space-x-2">
                  <MapPin className="w-5 h-5 text-lime-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-600">Pickup Address</p>
                    <p className="font-medium text-gray-800">
                      {selectedOrder.product?.address ||
                        selectedOrder.listing?.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Retailer Info */}
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-3">
                  Retailer Information
                </h4>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <User className="w-5 h-5 text-lime-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Retailer Name</p>
                      <p className="font-medium text-gray-800">
                        {selectedOrder.retailer.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Phone className="w-5 h-5 text-lime-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-800">
                        {selectedOrder.retailer.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Mail className="w-5 h-5 text-lime-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-800">
                        {selectedOrder.retailer.email}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Status */}
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-3">
                  Order Status
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Order Status</p>
                    <span
                      className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                        selectedOrder.status,
                      )}`}
                    >
                      {getStatusIcon(selectedOrder.status)}
                      <span>{selectedOrder.status.replace("_", " ")}</span>
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Payment Status</p>
                    <span
                      className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getPaymentColor(
                        selectedOrder.paymentStatus,
                      )}`}
                    >
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Order Created</p>
                    <p className="font-medium text-gray-800">
                      {new Date(selectedOrder.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex space-x-4">
                <button
                  onClick={() => handleDownloadInvoice(selectedOrder)}
                  className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <span>Download Invoice</span>
                </button>
                <button
                  onClick={() => setShowOrderDetails(false)}
                  className="flex-1 bg-gray-200 text-gray-700 cursor-pointer py-3 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Orders Found
          </h3>
          <p className="text-gray-600">
            {filterStatus === "ALL"
              ? "Orders will appear here once buyers accept your bids"
              : `No orders with status: ${filterStatus.replace("_", " ")}`}
          </p>
        </div>
      ) : (
        <div className="bg-white mb-30 rounded-xl shadow-sm border border-gray-200 overflow-visible">
          <table className="w-full">
            <thead className="bg-lime-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Product
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Retailer
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Order type
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Quantity
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Final Amount
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Order Date
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Payment
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                    {order.product?.name || order.listing?.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {order.retailer.name}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold
                        ${
                          order.saleType === "AUCTION"
                            ? "bg-purple-100 text-purple-700"
                            : order.saleType === "DIRECT"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                        }
                      `}
                    >
                      {order.saleType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {order.product?.quantity || order.quantity} kg
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-green-600">
                    ₹{order.finalAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        order.status,
                      )}`}
                    >
                      {getStatusIcon(order.status)}
                      <span>{order.status.replace("_", " ")}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getPaymentColor(
                        order.paymentStatus,
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="relative group">
                      <button className="flex items-center cursor-pointer space-x-1 text-lime-600 hover:text-lime-700 font-medium text-sm">
                        <span>Actions</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                        <button
                          onClick={() => handleViewDetails(order)}
                          className="w-full flex cursor-pointer items-center space-x-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View Details</span>
                        </button>
                        {order.paymentStatus === "SUCCESS" &&
                          order.status === "IN_PROGRESS" && (
                            <button
                              onClick={() => changeStatus(order.id)}
                              className="w-full flex cursor-pointer items-center space-x-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 border-t"
                            >
                              <TicketCheck className="w-4 h-4" />
                              <span>Mark as delivered</span>
                            </button>
                          )}
                        <button
                          onClick={() => handleDownloadInvoice(order)}
                          className="w-full flex items-center cursor-pointer space-x-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 border-t"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span>Download Invoice</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        currentPage={pageData.page}
        totalPages={pageData.totalPages}
        sidebarOpen={sidebarOpen}
        totalElements={pageData.totalElements}
        pageSize={pageData.size}
        isLast={pageData.last}
        onPageChange={handlePageChange}
        loading={loading}
      />
      
    </div>
  );
}

export default FarmerOrdersSection;
