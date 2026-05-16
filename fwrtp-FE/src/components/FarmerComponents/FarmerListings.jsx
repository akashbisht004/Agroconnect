import { useState, useEffect } from "react";
import {
  Plus,
  Package,
  MapPin,
  IndianRupee,
  Edit2,
  X,
  Upload,
} from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Pagination from "../Pagination";
import { EditListingModal } from "./UpdateListing";
import Swal from "sweetalert2";

function ListingsSection({ sidebarOpen }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    quantity: "",
    images: [],
    address: "",
    price: "",
  });
  const [listing, setListing] = useState(null);

  const fetchProducts = async (page = 0, size = 8) => {
    setLoading(true);
    try {
      const response = await api.get(
        `/farmer/listings?page=${page}&size=${size}`,
      );

      if (response.status === 200) {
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

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
        if (data.success) {
          uploadedUrls.push(data.data.url);
        }
      }

      setNewProduct((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const response = await api.post("/farmer/listings", newProduct);
      // console.log(response);
      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Product created successfully",
        });
      }
      setShowNewProductForm(false);
      setNewProduct({
        name: "",
        quantity: "",
        images: "",
        address: "",
        price: "",
      });
      fetchProducts();
    } catch (error) {
      console.error("Error creating product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    fetchProducts();

    // Listen for custom event to open new product form
    const handleOpenForm = () => setShowNewProductForm(true);
    window.addEventListener("openNewProductForm", handleOpenForm);

    return () => {
      window.removeEventListener("openNewProductForm", handleOpenForm);
    };
  }, []);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">My Listings</h2>
        <input
          type="text"
          placeholder="Search product by name.."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
        />
        <button
          onClick={() => setShowNewProductForm(true)}
          className="flex items-center space-x-2 cursor-pointer  bg-lime-600 text-white px-6 py-3 rounded-lg hover:bg-lime-700 transition shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">List New Product</span>
        </button>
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
                    imageUrl: "",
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
                    Minimum Price Per Unit (₹) *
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Address *
                </label>
                <textarea
                  name="address"
                  value={newProduct.address}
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
                    {newProduct.images
                      ? newProduct.images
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
                  disabled={loading}
                  className="flex-1 bg-lime-600 cursor-pointer text-white py-3 rounded-lg hover:bg-lime-700 transition font-medium disabled:opacity-50"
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
                      imageUrl: "",
                      pickupAddress: "",
                      estimatedDeliveryDays: "",
                      bidTimeframeHours: "",
                      minPricePerUnit: "",
                    });
                  }}
                  className="flex-1 bg-gray-200 cursor-pointer text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <EditListingModal
        listing={listing}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setListing(null);
        }}
        onUpdate={fetchProducts}
      />

      {loading && !showNewProductForm ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-6">
          {filteredProducts.map((product) => (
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
                      product.status === "ACTIVE"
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
                    <IndianRupee className="w-4 h-4 text-lime-600" />
                    <span className="line-clamp-1">{product.price}</span>
                  </div>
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

                  <div className="flex space-x-2 pt-3 border-t">
                    <button
                      onClick={() => {
                        setListing(product);
                        setShowEditModal(true);
                      }}
                      className="flex-1 cursor-pointer flex items-center justify-center space-x-1 bg-lime-50 text-lime-700 py-2 rounded-lg hover:bg-lime-100 transition text-sm font-medium"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={pageData.page}
        sidebarOpen={sidebarOpen}
        totalPages={pageData.totalPages}
        totalElements={pageData.totalElements}
        pageSize={pageData.size}
        isLast={pageData.last}
        onPageChange={handlePageChange}
        loading={loading}
      />
    </div>
  );
}

export default ListingsSection;
