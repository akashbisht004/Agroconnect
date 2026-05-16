import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import Pagination from "../Pagination";
import { api } from "../../lib/api";

export default function RetailersList({ sidebarOpen }) {
  const [retailersList, setRetailersList] = useState([]);
  const [showDoc, setShowDoc] = useState(false);
  const [docUrl, setDocUrl] = useState(null);
  const [pageData, setPageData] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });

  const getAllRetailers = async (page = 0, size = 5) => {
    const response = await api.get(
      `/admin/allRetailers?page=${page}&size=${size}`
    );
    // console.log(response);
    if (response.data.success) {
      console.log(response.data);
      const pageResponse = response.data.data;
      setRetailersList(pageResponse.content);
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
    getAllRetailers(newPage, pageData.size);
  };

  useEffect(() => {
    getAllRetailers();
  }, []);

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8">All Retailers</h2>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-10 py-4 text-sm font-semibold text-gray-900">
                Name
              </th>
              <th className="text-left px-10 py-4 text-sm font-semibold text-gray-900">
                Email
              </th>
              <th className="text-left px-15 py-4 text-sm font-semibold text-gray-900">
                Address
              </th>
              <th className="text-left px-8 py-4 text-sm font-semibold text-gray-900">
                Status
              </th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">
                DocumentID
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {retailersList.map((retailer) => (
              <tr key={retailer.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm text-gray-900">
                  {retailer.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {retailer.email}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {retailer.address}
                </td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    Verified
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => {
                      setDocUrl(retailer.governmentDocument);
                      setShowDoc(true);
                    }}
                    className="text-green-700 cursor-pointer underline hover:text-green-800 font-medium"
                  >
                    View Document
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white rounded-xl w-full max-w-4xl h-[80vh] shadow-2xl relative">
            <button
              onClick={() => {
                setShowDoc(false);
                setDocUrl(null);
              }}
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
