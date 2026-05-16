import { CheckCircle, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import Pagination from "../Pagination";
import Swal from "sweetalert2";

export default function VerificationRequests({ sidebarOpen }) {
  const [verificationList, setVerificationList] = useState([]);
  const [showDoc, setShowDoc] = useState(false);
  const [docUrl, setDocUrl] = useState(null);

  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });

  const onVerify = async (id) => {
    try {
      const response = await api.put(`/admin/verify/${id}`);
      console.log(response);
      if (response.status==200) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "User verified successfully",
        });
        getAllVerification();
        
      }
    } catch (e) {
      console.log(e.message);
    }
  };

  const onReject = async (id) => {
    try {
      const response = await api.delete(`/admin/reject/${id}`);
      if (response.data.success) {
        getAllVerification();
        Swal.fire({
          icon: "success",
          title: "Success",
          text: "User rejected successfully!",
        });
      }
    } catch (e) {
      console.log(e.message);
    }
  };

  const getAllVerification = async (page = 0, size = 10) => {
    const response = await api.get(
      `admin/verifications?page=${page}&size=${size}`
    );
    if (response.data.success) {
      console.log(response.data);
      const pageResponse = response.data.data;
      setVerificationList(pageResponse.content);
      setPageData({
        page: pageResponse.page,
        size: pageResponse.size,
        totalElements: pageResponse.totalElements,
        totalPages: pageResponse.totalPages,
        last: pageResponse.last,
      });
    }
  };

  const handlePageChange = (newPage) => {
    getAllVerification(newPage, pageData.size);
  };

  useEffect(() => {
    getAllVerification(0, 5);
  }, []);

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8">
        Verification Requests
      </h2>
      {verificationList.length == 0 && (
        <>
          <div className="text-4xl">
            <strong>No Pending Verifications</strong>
          </div>
        </>
      )}
      <div className="space-y-4">
        {verificationList.map((request) => (
          <div
            key={request.id}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {request.name}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      request.userType === "Farmer"
                        ? "bg-lime-100 text-lime-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {request.userType}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">Email:</span> {request.email}
                  </div>
                  <div>
                    <span className="font-medium">Phone:</span> {request.phone}
                  </div>
                  <div>
                    <span className="font-medium">Address:</span>{" "}
                    {request.address}
                  </div>
                  <div>
                    <span className="font-medium">GovernmentId:</span>{" "}
                    <button
                      onClick={() => {
                        setDocUrl(request.governmentDocument);
                        setShowDoc(true);
                      }}
                      className="text-green-700 cursor-pointer underline hover:text-green-800 font-medium"
                    >
                      View Document
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => onVerify(request.id, request.name)}
                  className="flex items-center space-x-2 px-4 py-2 cursor-pointer bg-lime-600 text-white rounded-lg hover:bg-lime-700 transition"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Verify</span>
                </button>
                <button
                  onClick={() => onReject(request.id, request.name)}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 cursor-pointer text-white rounded-lg hover:bg-red-700 transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white rounded-xl w-full max-w-4xl h-[80vh] shadow-2xl relative">
            <button
              onClick={() =>{
                setShowDoc(false);
                setDocUrl(null);
              } }
              className="absolute cursor-pointer top-3 right-3 text-gray-600 hover:text-black text-xl"
            >
              ✕
            </button>

            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-xl">
              <img
                src={docUrl}
                title="Government Document"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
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
      />
    </div>
  );
}
