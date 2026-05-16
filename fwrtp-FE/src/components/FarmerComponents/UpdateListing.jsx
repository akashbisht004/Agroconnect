import { useState } from "react";
import { X, Upload, Trash2, AlertCircle, ImagePlus } from "lucide-react";
import { api } from "../../lib/api";
import Swal from "sweetalert2";

export const EditListingModal = ({ listing, isOpen, onClose, onUpdate }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    quantity: listing.quantity,
    price: listing.price,
    address: listing.address,
  });
  const [images, setImages] = useState(listing.images || []);
  const [imagesToRemove, setImagesToRemove] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRemoveImage = (imageUrl) => {
    setImagesToRemove((prev) => [...prev, imageUrl]);
    setImages((prev) => prev.filter((img) => img !== imageUrl));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploadingImage(true);
    setError("");

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch(
          "https://api.imgbb.com/1/upload?key=2fe8ec49801ba50d1cbc6ffbaee0f524",
          {
            method: "POST",
            body: formData,
          },
        );

        const data = await response.json();

        if (!data.success) {
          throw new Error("Failed to upload image");
        }

        return data.data.url;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError("Failed to upload images. Please try again.");
      console.error("Image upload error:", err);
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError("");

    try {
      const updatePayload = {
        quantity: parseFloat(formData.quantity),
        price: parseFloat(formData.price),
        address: formData.address,
        removeImages: imagesToRemove.length > 0 ? imagesToRemove : null,
        addImages:
          images.filter((img) => !listing.images.includes(img)).length > 0
            ? images.filter((img) => !listing.images.includes(img))
            : null,
      };

      const response = await api.patch(
        `/farmer/listings/${listing.id}`,
        updatePayload,
      );
      // console.log(response);
      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Product updated successfully",
        });
      }
      if (!response.data.success) {
        throw new Error(data.message || "Failed to update listing");
      }
      console.log(response);
      onUpdate();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Edit Listing</h2>
          <button
            onClick={onClose}
            className="text-gray-400 cursor-pointer hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name
              </label>
              <input
                type="text"
                value={listing.name}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                Product name cannot be changed
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity (kg)
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows="3"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Images
              </label>
              <div className="space-y-3">
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={img}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img)}
                          className="absolute cursor-pointer top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="image-upload"
                    className={`flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-lime-500 hover:bg-lime-50 transition cursor-pointer ${
                      isUploadingImage ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {isUploadingImage ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-lime-600"></div>
                        <span className="text-sm font-medium text-gray-700">
                          Uploading...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-5 h-5 text-lime-600" />
                        <span className="text-sm font-medium text-gray-700">
                          Upload Images from Device
                        </span>
                      </>
                    )}
                  </label>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={isUploadingImage}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading || isUploadingImage}
              className="flex-1 px-4 cursor-pointer py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || isUploadingImage}
              className="flex-1 px-4 cursor-pointer py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 transition font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isLoading ? "Updating..." : "Update Listing"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditListingModal;
