import { useState, useEffect } from "react";
import { Package, Clock, MapPin, Calendar, X } from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Swal from "sweetalert2";
import Pagination from "../Pagination";

function ProductsSection({ onNavigate, sidebarOpen }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [bidAmount, setBidAmount] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });

  const fetchProducts = async (page = 0, size = 10) => {
    try {
      setLoading(true);
      const response = await api.get(
        `/retailer/products/open?page=${page}&size=${size}`,
      );
      // console.log(response);
      if (response.status == 200) {
        // console.log(response.data);
        const pageResponse = response.data.data;
        setProducts(pageResponse.content || []);
        setPageData(pageResponse);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    fetchProducts(newPage, pageData.size);
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const validateBid = (amount, product) => {
    const bid = Number(amount);

    if (!bid || bid <= 0) {
      return "Bid amount must be greater than 0";
    }

    if (bid < product.minBidAmount) {
      return `Bid must be at least ₹${product.minBidAmount}`;
    }

    if (product.highestBid > 0 && bid <= product.highestBid) {
      return `Bid must be higher than current max bid ₹${product.highestBid}`;
    }

    return null;
  };

  const isBidInvalid = () => {
    if (!selectedProduct) return true;
    return validateBid(bidAmount, selectedProduct) !== null;
  };

  const handleAcceptBid = async (bidId) => {
    try {
      setLoading(true);
      setErrorMessage("");
      const response = await api.post(`/retailer/bids/${bidId}`, {
        price: bidAmount,
      });

      if (response.status == 200) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Placed bid successfully",
        });
        fetchProducts();
        setSelectedProduct("");
        onNavigate("bids");
      } else throw new Error("Enter valid bid");
    } catch (error) {
      console.error("Error accepting bid:", error);
      setErrorMessage("Enter valid bid amount");
    } finally {
      setLoading(false);
    }
  };

  function getTimeLeft(diffMs) {
    if (diffMs <= 0) {
      return { hours: 0, minutes: 0, seconds: 0 };
    }
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86400); // 24 * 60 * 60
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds };
  }

  function Countdown({ bidEndTime }) {
    const [timeLeft, setTimeLeft] = useState({});

    useEffect(() => {
      const end = new Date(bidEndTime).getTime();

      const interval = setInterval(() => {
        const now = Date.now();
        const diff = end - now;

        setTimeLeft(getTimeLeft(diff));

        if (diff <= 0) {
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }, [bidEndTime]);

    return (
      <span className="font-medium text-red-600">
        {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m{" "}
        {timeLeft.seconds}s
      </span>
    );
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Listed Products</h2>
        <input
          type="text"
          placeholder="Search product by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white mb-20 rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Products Found
          </h3>
          <p className="text-gray-500">Try searching with a different name</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className=" bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition"
            >
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition"
              >
                <ImageCarousel images={product.images} />
                <div className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-800">
                      {product.name}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        product.status === "BIDDING_OPEN"
                          ? "bg-green-100 text-green-700"
                          : product.status === "COMPLETED"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {product.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4 text-lime-600" />
                      <span>
                        <strong>{product.quantity}</strong> {product.unit} kg
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-lime-600" />
                      <span className="line-clamp-1">{product.address}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-lime-600" />
                      <span>{product.estimatedDeliveryDays} days delivery</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-lime-600" />
                      <span>
                        {" "}
                        Bid ends in:{" "}
                        <Countdown bidEndTime={product.bidEndTime} />
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 bg-gray-50 rounded-lg p-3 text-center">
                      <div>
                        <p className="text-xs text-gray-500">Min Bid</p>
                        <p className="font-semibold text-gray-800">
                          ₹{product.minBidAmount}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Max Bid</p>
                        <p className="font-semibold text-gray-800">
                          {product.highestBid > 0
                            ? `₹${product.highestBid}`
                            : "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Bids</p>
                        <p className="font-semibold text-gray-800">
                          {product.totalBids}
                        </p>
                      </div>
                    </div>

                    <div
                      className="text-center text-lime-500 hover:text-lime-600 cursor-pointer"
                      onClick={() => setSelectedProduct(product)}
                    >
                      View Details
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {selectedProduct && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
                {/* Header */}
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold">{selectedProduct.name}</h3>
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setBidAmount("");
                      setErrorMessage("");
                    }}
                  >
                    <X className="cursor-pointer" />
                  </button>
                </div>

                {/* Product details */}
                <ImageCarousel images={selectedProduct.images} />

                <p>
                  <strong>Quantity:</strong> {selectedProduct.quantity}{" "}
                  {selectedProduct.unit}
                </p>
                <p>
                  <strong>Address:</strong> {selectedProduct.address}
                </p>
                <p>
                  <strong>Max Bid:</strong> ₹{selectedProduct.highestBid}
                </p>

                <p>
                  <strong>Bid Ends In:</strong>{" "}
                  <Countdown bidEndTime={selectedProduct.bidEndTime} />
                </p>
                {errorMessage && (
                  <div className="mb-3 rounded-md border border-red-500 bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </div>
                )}
                <input
                  type="number"
                  min={Math.max(
                    selectedProduct.minBidAmount,
                    selectedProduct.highestBid + 1,
                  )}
                  value={bidAmount}
                  onChange={(e) => {
                    setBidAmount(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder={`Enter bid > ₹${Math.max(
                    selectedProduct.minBidAmount,
                    selectedProduct.highestBid,
                  )}`}
                  className={`w-full border rounded px-3 py-2 ${
                    errorMessage ? "border-red-500" : "border-gray-300"
                  }`}
                />

                <button
                  onClick={() => handleAcceptBid(selectedProduct.id)}
                  disabled={loading || isBidInvalid()}
                  className={`px-4 py-2 rounded text-white ${
                    loading || isBidInvalid()
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 cursor-pointer"
                  }`}
                >
                  Place Bid
                </button>
              </div>
            </div>
          )}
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

export default ProductsSection;
