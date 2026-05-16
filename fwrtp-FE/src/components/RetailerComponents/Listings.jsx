import { useState, useEffect } from "react";
import { Package, MapPin, X, User, IndianRupee, Star } from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Pagination from "../Pagination";
import Swal from "sweetalert2";
import ProductFilter from "./Filter";

function Listings({ onNavigate, sidebarOpen }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [bidAmount, setBidAmount] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });

  const [filters, setFilters] = useState({
    search: null,
    minPrice: null,
    maxPrice: null,
  });

  const fetchProducts = async (page = 0, size = 6) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        size,
      });
      if (filters.search) params.append("search", filters.search);
      if (filters.minPrice) params.append("minPrice", filters.minPrice);
      if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
      const response = await api.get(`/retailer/listings?${params.toString()}`);
      // console.log(response);
      if (response.status == 200) {
        // console.log(response.data.data);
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

  const validateBid = (amount, product) => {
    const bid = Number(amount);

    if (!bid || bid <= 0) {
      return "Quantity must be greater than 0";
    }

    if (bid > product.quantity) {
      return `Quantity must be less than ${product.quantity}`;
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
      const response = await api.post(`/retailer/listings/${bidId}`, {
        price: bidAmount,
      });

      if (response.status == 200) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Placed order successfully",
        });
        fetchProducts();
        setSelectedProduct("");
        onNavigate("orders");
      } else throw new Error("Enter valid amount");
    } catch (error) {
      console.error("Error accepting purchase:", error);
      setErrorMessage("Enter valid amount");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">
          Products for direct purchases
        </h2>
        <ProductFilter onApply={setFilters} />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Products Found
          </h3>
          <p className="text-gray-500">Try searching with a different name</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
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
                        product.status === "AVAILABLE"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-400 text-red-600"
                      }`}
                    >
                      {product.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4 text-lime-600" />
                      <span>
                        Available stock: <strong>{product.quantity} kg</strong>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-lime-600" />
                      <span>
                        Listed by: <strong>{product.farmer.name}</strong>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-lime-600" />
                      <span>
                        Farmer Rating:{" "}
                        <strong>
                          {product.farmer.averageRating.toFixed(2)}/5
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-lime-600" />
                      <span className="line-clamp-1">
                        Produce from: {product.address}
                      </span>
                    </div>

                    <div className=" bg-gray-50 rounded-lg p-3 text-center">
                      <div>
                        <p className="text-xs text-gray-500">Price per unit:</p>
                        <p className="font-semibold text-xl text-gray-800">
                          <strong>₹{product.price}</strong>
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
            <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
              <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
                {/* Header */}
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold">{selectedProduct.name}</h3>
                  <button onClick={() => setSelectedProduct(null)}>
                    <X className="cursor-pointer" />
                  </button>
                </div>

                {/* Product details */}
                <ImageCarousel images={selectedProduct.images} />

                <p>
                  <strong>Quantity:</strong> {selectedProduct.quantity} kg
                </p>
                <p>
                  <strong>Price per unit:</strong> ₹{selectedProduct.price}
                </p>
                <p>
                  <strong>Address:</strong> {selectedProduct.address}
                </p>

                {errorMessage && (
                  <div className="mb-3 rounded-md border border-red-500 bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </div>
                )}
                <input
                  type="number"
                  max={selectedProduct.quantity}
                  value={bidAmount}
                  onChange={(e) => {
                    setBidAmount(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder={`Enter quantity < ${selectedProduct.quantity}`}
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
                  Buy now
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

export default Listings;
