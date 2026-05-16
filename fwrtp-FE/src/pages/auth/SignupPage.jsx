import { useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Upload,
  User,
  MapPin,
  FileText,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export default function RegistrationForm() {

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    userType: "",
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    document: null,
  });
  const [error,setError]=useState("");
  const navigate = useNavigate();

  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    setError("");
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("image", file);
    setError("");
    try {
      console.log("send to imgbb")
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=2fe8ec49801ba50d1cbc6ffbaee0f524`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await res.json();
      if(data.success){
       
         setFormData((prev) => ({ ...prev, document: data.data.url }));
      }else{
        throw new Error ("Sorry failed to upload image.Please try again later");
      }
    } catch (e) {
      setError(e.message);
      //console.log(e.message);
    }
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };
  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    setError("");
    const jsonData = {
      userType: formData.userType,
      name: formData.fullName,
      phone: formData.phone,
      email: formData.email,
      address: [
        formData.address,
        formData.city,
        formData.state,
        formData.pincode,
      ].join(", "),
      governmentDocument: formData.document,
    };

    try {
      const response = await api.post("/auth/register", jsonData);

      if (response.data.success) {
        setSubmitted(true);
      } else {
        throw new Error(response.data.message);
      }
      //console.log(response.data);
    } catch (error) {
      setError(error.message);
      console.error("Registration failed:", error.message );
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.userType !== "";
      case 2:
        return formData.fullName && formData.phone && formData.email;
      case 3:
        return (
          formData.address &&
          formData.city &&
          formData.state &&
          formData.pincode
        );
      case 4:
        return formData.document !== null;
      default:
        return false;
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-linear-to-br from-lime-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-lime-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-lime-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Registration Submitted!
          </h2>
          <p className="text-gray-600 mb-6">
            Thank you for registering as a{" "}
            <span className="font-semibold text-lime-600">
              {formData.userType}
            </span>
            .
          </p>
          <p className="text-gray-600 mb-8">
            Our admin team will verify your details and send your username and
            password to <span className="font-semibold">{formData.email}</span>{" "}
            within 24-48 hours.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-lime-600 text-white  cursor-pointer px-8 py-3 rounded-lg hover:bg-lime-700 transition-colors font-medium"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-lime-50 to-green-50 flex items-center justify-center p-4">
      {/* Back to Home Button - Outside main card */}
      <div className="absolute top-8 left-8">
        <button
          onClick={() => (window.location.href = "/")}
          className="flex items-center px-4 py-2 bg-white cursor-pointer text-gray-700 rounded-lg shadow-md hover:shadow-lg hover:text-lime-700 transition-all"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Back to Home
        </button>
      </div>
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Create Account
          </h1>
          <p className="text-gray-600">
            Join our farmer-retailer trading platform
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                    step >= s
                      ? "bg-lime-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {s}
                </div>
                <span className="text-xs mt-2 text-gray-600">
                  {s === 1
                    ? "Role"
                    : s === 2
                    ? "Details"
                    : s === 3
                    ? "Address"
                    : "Document"}
                </span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-lime-600 transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 shrink-0 mt-0.5" />
            <span className="text-red-800 text-sm">{error}</span>
          </div>
        )}
        {/* Form Steps */}
        <div>
          {/* Step 1: User Type Selection */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Select Your Role
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, userType: "Farmer" }))
                  }
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.userType === "Farmer"
                      ? "border-lime-600 bg-lime-50"
                      : "border-gray-200 hover:border-lime-300"
                  }`}
                >
                  <div className="text-4xl mb-3">🌾</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Farmer
                  </h3>
                  <p className="text-gray-600 text-sm">
                    I want to sell my produce
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, userType: "Retailer" }))
                  }
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.userType === "Retailer"
                      ? "border-lime-600 bg-lime-50"
                      : "border-gray-200 hover:border-lime-300"
                  }`}
                >
                  <div className="text-4xl mb-3">🏪</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Retailer
                  </h3>
                  <p className="text-gray-600 text-sm">I want to buy produce</p>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Basic Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center mb-6">
                <User className="w-6 h-6 text-lime-600 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">
                  Basic Details
                </h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                  placeholder="+91 1234567890"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                  placeholder="your.email@example.com"
                  required
                />
              </div>
            </div>
          )}

          {/* Step 3: Address */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center mb-6">
                <MapPin className="w-6 h-6 text-lime-600 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">
                  Address Information
                </h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Street Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your complete address"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                    placeholder="City"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State *
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                    placeholder="State"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PIN Code *
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                  placeholder="123456"
                  maxLength="6"
                  required
                />
              </div>
            </div>
          )}

          {/* Step 4: Document Upload */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center mb-6">
                <FileText className="w-6 h-6 text-lime-600 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">
                  Government Document
                </h2>
              </div>
              <p className="text-gray-600 mb-4">
                Please upload a government-issued ID image(Aadhaar Card, PAN
                Card, Driving License, etc.)
              </p>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-lime-400 transition-colors">
                <input
                  type="file"
                  id="document"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".jpg,.jpeg,.png"
                  required
                />
                <label htmlFor="document" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 font-medium mb-2">
                    {formData.document
                      ? formData.document.name
                      : "Click to upload document"}
                  </p>
                  <p className="text-sm text-gray-500">
                    PDF, JPG, PNG (Max 5MB)
                  </p>
                </label>
              </div>
              {formData.document && (
                <div className="bg-lime-50 border border-lime-200 rounded-lg p-4 flex items-center">
                  <CheckCircle className="w-5 h-5 text-lime-600 mr-3" />
                  <span className="text-lime-800 font-medium">
                    Document uploaded successfully
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center cursor-pointer px-6 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                <ChevronLeft className="w-5 h-5 mr-2" />
                Previous
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!isStepValid()}
                className={`flex items-center  px-6 py-3 rounded-lg font-medium ml-auto transition-colors ${
                  isStepValid()
                    ? "bg-lime-600 text-white hover:bg-lime-700 cursor-pointer"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Next
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isStepValid()}
                className={`flex items-center px-8 py-3 rounded-lg font-medium ml-auto transition-colors ${
                  isStepValid()
                    ? "bg-lime-600 text-white hover:bg-lime-700 cursor-pointer"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Submit Registration
              </button>
            )}
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Already have an account?{" "}
              <a
                href="/auth/login"
                className="text-lime-600 hover:text-lime-700 font-medium"
              >
                Login here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
