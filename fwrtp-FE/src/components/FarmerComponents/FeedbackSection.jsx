import { useState, useEffect } from "react";
import { Star, Calendar, Package, User, IndianRupee } from "lucide-react";
import { api } from "../../lib/api";
import Pagination from "../Pagination";

const StarRating = ({ rating }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={20}
          className={`${
            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-2 text-sm font-medium text-gray-700">{rating}/5</span>
    </div>
  );
};

const FeedbackCard = ({ feedback }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header with Rating and Date */}
      <div className="flex items-start justify-between mb-4">
        <StarRating rating={feedback.rating} />
        <div className="flex items-center text-sm text-gray-500">
          <Calendar size={16} className="mr-1" />
          {formatDate(feedback.createdAt)}
        </div>
      </div>

      {/* Feedback Message */}
      {feedback.message && (
        <div className="mb-4">
          <p className="text-gray-700 leading-relaxed">{feedback.message}</p>
        </div>
      )}

      {/* Retailer Info */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200">
        <User size={18} className="text-gray-500" />
        <span className="text-sm text-gray-600">
          By{" "}
          <span className="font-medium text-gray-800">
            {feedback.retailerName}
          </span>
        </span>
      </div>

      {/* Order Details */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Order Details
        </h4>

        <div className="space-y-2">
          {/* Product */}
          <div className="flex items-start gap-2">
            <Package size={16} className="text-gray-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Product</p>
              <p className="text-sm font-medium text-gray-800">
                {feedback.productSummaryDTO.name}
                <span className="text-gray-500 ml-2">
                  (Qty: {feedback.productSummaryDTO.quantity})
                </span>
              </p>
            </div>
          </div>

          {/* Amount */}
          <div className="flex items-start gap-2">
            <IndianRupee size={16} className="text-gray-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Order Amount</p>
              <p className="text-sm font-medium text-gray-800">
                {formatCurrency(feedback.amount)}
              </p>
            </div>
          </div>

          {/* Order Date */}
          <div className="flex items-start gap-2">
            <Calendar size={16} className="text-gray-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Order Date</p>
              <p className="text-sm font-medium text-gray-800">
                {formatDate(feedback.orderCreatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FeedbackSection = ({ isSidebarOpen }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });
  const [averageRating, setAverageRating] = useState(0);

  const fetchStats = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/farmer/stats");

      if (response.data.success) {
        // console.log(response.data.data);
        const pageResponse = response.data.data;
        setAverageRating(pageResponse.averageRating);
      } else {
        setError("Failed to load feedbacks");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async (page = 0, size = 6) => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/farmer/feedback?page=${page}&size=${size}`,
      );

      if (response.data.success) {
        // console.log(response.data.data);
        const pageResponse = response.data.data;
        setFeedbacks(pageResponse.content);
        setPageData({
          page: pageResponse.page,
          size: pageResponse.size,
          totalElements: pageResponse.totalElements,
          totalPages: pageResponse.totalPages,
          last: pageResponse.last,
        });
      } else {
        setError("Failed to load feedbacks");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
    fetchStats();
  }, []);

  const handlePageChange = (newPage) => {
    fetchFeedbacks(newPage, pageData.size);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Customer Feedbacks
          </h1>
          <p className="text-gray-600">
            See what your customers are saying about your products
          </p>
        </div>

        {!loading && feedbacks.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Total Feedbacks</p>
                <p className="text-3xl font-bold text-gray-800">
                  {pageData.totalElements}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-3xl font-bold text-gray-800">
                    {averageRating.toFixed(2)}
                  </p>
                  <Star size={24} className="fill-yellow-400 text-yellow-400" />
                </div>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading feedbacks...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && feedbacks.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Star size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No feedbacks yet
            </h3>
            <p className="text-gray-600">
              Your customers haven't provided any feedback yet. Keep delivering
              great products!
            </p>
          </div>
        )}

        {!loading && !error && feedbacks.length > 0 && (
          <>
            <div className="grid mb-10 grid-cols-1 lg:grid-cols-3 gap-6">
              {feedbacks.map((feedback) => (
                <FeedbackCard key={feedback.id} feedback={feedback} />
              ))}
            </div>
          </>
        )}

        {pageData.totalPages > 1 && (
          <Pagination
            currentPage={pageData.page}
            totalPages={pageData.totalPages}
            sidebarOpen={isSidebarOpen}
            totalElements={pageData.totalElements}
            pageSize={pageData.size}
            isLast={pageData.last}
            onPageChange={handlePageChange}
            loading={loading}
          />
        )}
        
      </div>
    </div>
  );
};

export default FeedbackSection;
