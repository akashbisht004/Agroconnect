import { useState, useEffect } from "react";
import {
  Plus,
  Package,
  Clock,
  MapPin,
  Calendar,
  IndianRupee,
  Eye,
  X,
  Upload,
} from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Pagination from "../Pagination";
import Swal from "sweetalert2";
import ProductFilter from "../FarmerComponents/ProductFilter";

function ProductsSection({ isSidebarOpen, onNavigate }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [showBidsModal, setShowBidsModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [bids, setBids] = useState([]);
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
  });

  const [isBidEnabled, setIsBidEnabled] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: "",
    quantity: "",
    imageUrls: [],
    pickupAddress: "",
    estimatedDeliveryDays: "",
    bidEndTime: "",
    minPricePerUnit: "",
  });

  const isFormValid = () => {
    if (
      !newProduct.name ||
      !newProduct.quantity ||
      !newProduct.minPricePerUnit ||
      !newProduct.pickupAddress ||
      !newProduct.imageUrls ||
      newProduct.imageUrls.length === 0
    ) {
      return false;
    }
    if (isBidEnabled) {
      if (!newProduct.estimatedDeliveryDays || !newProduct.bidEndTime) {
        return false;
      }
    }

    return true;
  };

  const fetchProducts = async (page = 0, size = 8) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        size,
      });

      if (filters.search) params.append("search", filters.search);
      if (filters.status) params.append("status", filters.status);

      const response = await api.get(`/farmer/products?${params}`);
      if (response.data.success) {
        // console.log(response.data.data);
        const pageResponse = response.data.data;
        setProducts(pageResponse.content);
        setPageData({
          page: pageResponse.page,
          size: pageResponse.size,
          totalElements: pageResponse.totalElements,
          totalPages: pageResponse.totalPages,
          last: pageResponse.last,
        });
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

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    try {
      const uploadedUrls = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("image", file);

        const res = await fetch(
          `https://api.imgbb.com/1/upload?key=2fe8ec49801ba50d1cbc6ffbaee0f524`,
          { method: "POST", body: formData },
        );

        const data = await res.json();
        console.log(data.success);
        if (data.success) {
          uploadedUrls.push(data.data.url);
        } else throw new Error(data.error);
      }

      setNewProduct((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, ...uploadedUrls],
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBids = async (productId) => {
    try {
      setLoading(true);
      const response = await api.get(`/farmer/products/${productId}/bids`);
      if (response.data.success) {
        // console.log(response.data);
        setBids(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching bids:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    if (!isFormValid()) return;

    e.preventDefault();

    try {
      setLoading(true);
      if (isBidEnabled) {
        const endTime = new Date(newProduct.bidEndTime);
        if (endTime <= new Date()) {
          alert("Bid end time must be in the future");
          return;
        }

        const payload = {
          produceName: newProduct.name,
          quantity: Number(newProduct.quantity),
          address: newProduct.pickupAddress,
          images: newProduct.imageUrls,
          minPrice: Number(newProduct.minPricePerUnit),
          estimatedTime: Number(newProduct.estimatedDeliveryDays),
          bidTimeFrame: newProduct.bidEndTime,
        };
        const response = await api.post("/farmer/products", payload);
        if (response.status === 200) {
          console.log("Sended bid req");
          console.log(response);
          Swal.fire({
            icon: "success",
            title: "Done",
            text: "Product created successfully",
          });
        }
      } else {
        setLoading(true);
        const payload = {
          name: newProduct.name,
          quantity: newProduct.quantity,
          images: newProduct.imageUrls,
          address: newProduct.pickupAddress,
          price: newProduct.minPricePerUnit,
        };

        const response = await api.post("/farmer/listings", payload);
        if (response.status === 200) {
          console.log(response);
          Swal.fire({
            icon: "success",
            title: "Done",
            text: "Product Created successfully",
          });

          console.log("sended list req");
          onNavigate("listings");
        }
      }
    } catch (error) {
      console.error("Error creating product:", error);
    } finally {
      setLoading(false);
      setShowNewProductForm(false);
      setNewProduct({
        name: "",
        quantity: "",
        imageUrls: [],
        pickupAddress: "",
        estimatedDeliveryDays: "",
        bidTimeframeHours: "",
        minPricePerUnit: "",
      });
      fetchProducts();
    }
  };

  const handleViewBids = (product) => {
    setSelectedProduct(product);
    fetchBids(product.id);
    setShowBidsModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    fetchProducts();
    const handleOpenForm = () => setShowNewProductForm(true);
    window.addEventListener("openNewProductForm", handleOpenForm);

    return () => {
      window.removeEventListener("openNewProductForm", handleOpenForm);
    };
  }, [filters]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">My Products</h2>
        <div className="flex flex-col gap-4">
          <button
            onClick={() => setShowNewProductForm(true)}
            className="flex items-center space-x-2 bg-lime-600 cursor-pointer text-white px-6 py-3 rounded-lg hover:bg-lime-700 transition shadow-md"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">List New Product</span>
          </button>
          <div className="flex justify-end">
            {" "}
            <ProductFilter onApply={setFilters} />
          </div>
        </div>
      </div>

      {showNewProductForm && (
        <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-lime-50">
              <h3 className="text-2xl font-bold text-gray-800">
                List New Product
              </h3>
              <button
                onClick={() => {
                  setShowNewProductForm(false);
                  setNewProduct({
                    name: "",
                    quantity: "",
                    imageUrls: [],
                    pickupAddress: "",
                    estimatedDeliveryDays: "",
                    bidTimeframeHours: "",
                    minPricePerUnit: "",
                  });
                }}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">
                    Enable Bidding
                  </label>
                  <p className="text-xs text-gray-600">
                    Allow buyers to bid on this product
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBidEnabled(!isBidEnabled)}
                  className={`relative cursor-pointer inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    isBidEnabled ? "bg-lime-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      isBidEnabled ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={newProduct.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  placeholder=""
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={newProduct.quantity}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    placeholder="500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isBidEnabled
                      ? "Minimum Price Per Unit (₹) *"
                      : "Price Per Unit (₹) *"}
                  </label>
                  <input
                    type="number"
                    name="minPricePerUnit"
                    value={newProduct.minPricePerUnit}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    placeholder="50"
                  />
                </div>
              </div>

              {isBidEnabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delivery Time (days) *
                    </label>
                    <input
                      type="number"
                      name="estimatedDeliveryDays"
                      value={newProduct.estimatedDeliveryDays}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                      placeholder="3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bid End Date & Time *
                    </label>

                    <input
                      type="datetime-local"
                      name="bidEndTime"
                      value={newProduct.bidEndTime}
                      onChange={handleInputChange}
                      required
                      min={new Date().toISOString().slice(0, 16)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg
               focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Address *
                </label>
                <textarea
                  name="pickupAddress"
                  value={newProduct.pickupAddress}
                  onChange={handleInputChange}
                  required
                  rows="2"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  placeholder="Enter complete pickup address"
                />
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-lime-400 transition-colors">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Image
                </label>
                <input
                  type="file"
                  multiple
                  id="document"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".jpg,.jpeg,.png"
                  required
                />
                <label htmlFor="document" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 font-medium mb-2">
                    {newProduct.imageUrls
                      ? newProduct.imageUrls
                      : "Click to upload image"}
                  </p>
                  <p className="text-sm text-gray-500">
                    PDF, JPG, PNG (Max 5MB)
                  </p>
                </label>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  onClick={handleCreateProduct}
                  disabled={loading || !isFormValid()}
                  className="flex-1 bg-lime-600 text-white py-3 cursor-pointer rounded-lg hover:bg-lime-700 transition font-medium disabled:opacity-50"
                >
                  {loading ? "Creating..." : "List Product"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewProductForm(false);
                    setNewProduct({
                      name: "",
                      quantity: "",
                      imageUrls: [],
                      pickupAddress: "",
                      estimatedDeliveryDays: "",
                      bidTimeframeHours: "",
                      minPricePerUnit: "",
                    });
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 cursor-pointer py-3 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showBidsModal && selectedProduct && (
        <div className="fixed inset-0 bg-transparent bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-blue-50">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">
                  Bids for {selectedProduct.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Review and accept bids from buyers
                </p>
              </div>
              <button
                onClick={() => setShowBidsModal(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              {bids.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No bids received yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bids.map((bid) => (
                    <div
                      key={bid.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold text-lg text-gray-800">
                            {bid.retailer.name}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {new Date(bid.bidTime).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            bid.status === "PLACED"
                              ? "bg-yellow-100 text-yellow-700"
                              : bid.status === "WINNER"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {bid.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Price/Unit</p>
                          <p className="text-lg font-bold text-lime-600">
                            ₹{bid.bidAmount}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {loading && !showNewProductForm && !showBidsModal ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Products Listed
          </h3>
          <p className="text-gray-600 mb-6">
            Start by listing your first product
          </p>
          <button
            onClick={() => setShowNewProductForm(true)}
            className="inline-flex items-center cursor-pointer space-x-2 bg-lime-600 text-white px-6 py-3 rounded-lg hover:bg-lime-700 transition"
          >
            <Plus className="w-5 h-5" />
            <span>List Product</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-sm border-5 border-gray-200 overflow-hidden hover:shadow-lg transition"
            >
              <ImageCarousel images={product.images} />
              <div className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-gray-800">
                    {product.name}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      product.status === "ORDER_CREATED"
                        ? "bg-green-100 text-green-700"
                        : product.status === "BIDDING_OPEN"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {product.status.replace("_", " ")}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Package className="w-4 h-4 text-lime-600" />
                    <span>
                      <strong>{product.quantity}</strong> kg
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
                      Bid End:{" "}
                      {new Date(product.bidEndTime).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <IndianRupee className="w-4 h-4 text-lime-600" />
                    <span>
                      Min: <strong>₹{product.minBidAmount}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2 pt-3 border-t">
                  <button
                    onClick={() => handleViewBids(product)}
                    className="flex-1 cursor-pointer flex items-center justify-center space-x-1 bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Bids</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
      
    </div>
  );
}

export default ProductsSection;
