import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";


const Pagination = ({
  currentPage,
  sidebarOpen,
  totalPages,
  totalElements,
  pageSize,
  isLast,
  onPageChange,
  loading = false,
}) => {

  const startItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(0);

      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages - 2, currentPage + 1);

      if (currentPage <= 2) {
        endPage = 3;
      }

      if (currentPage >= totalPages - 3) {
        startPage = totalPages - 4;
      }

      if (startPage > 1) {
        pages.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages - 2) {
        pages.push("...");
      }

      pages.push(totalPages - 1);
    }

    return pages;
  };

  const handlePageClick = (page) => {
    if (page !== currentPage && page >= 0 && page < totalPages && !loading) {
      onPageChange(page);
    }
  };

  if (totalPages <= 1) {
    return null; 
  }

  return (
    <div
      className={`border-4 bottom-0 right-0 z-50
    ${sidebarOpen ? "left-64" : "left-20"}
    flex items-center justify-between
    px-4 py-3 bg-white
    border-t border-gray-200 sm:px-6`}
    >
      {" "}

      <div className="flex justify-between flex-1 sm:hidden">
        <button
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 0 || loading}
          className="relative cursor-pointer inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={isLast || loading}
          className="relative cursor-pointer inline-flex items-center px-4 py-2 ml-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>

      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between ">
        <div>
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{startItem}</span> to{" "}
            <span className="font-medium">{endItem}</span> of{" "}
            <span className="font-medium">{totalElements}</span> results
          </p>
        </div>
        <div>
          <nav
            className="inline-flex -space-x-px rounded-md shadow-sm"
            aria-label="Pagination"
          >
            {/* First page button */}
            <button
              onClick={() => handlePageClick(0)}
              disabled={currentPage === 0 || loading}
              className="relative cursor-pointer inline-flex items-center px-2 py-2 text-gray-400 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              title="First page"
            >
              <ChevronsLeft className="w-5 h-5" />
            </button>

            {/* Previous button */}
            <button
              onClick={() => handlePageClick(currentPage - 1)}
              disabled={currentPage === 0 || loading}
              className="relative cursor-pointer inline-flex items-center px-2 py-2 text-gray-400 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Page numbers */}
            {getPageNumbers().map((page, index) => {
              if (page === "...") {
                return (
                  <span
                    key={`ellipsis-${index}`}
                    className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300"
                  >
                    ...
                  </span>
                );
              }

              return (
                <button
                  key={page}
                  onClick={() => handlePageClick(page)}
                  disabled={loading}
                  className={`relative inline-flex cursor-pointer items-center px-4 py-2 text-sm font-medium border ${
                    currentPage === page
                      ? "z-10 bg-lime-600 cursor-pointer text-white border-lime-600"
                      : "text-gray-700 bg-white border-gray-300 hover:bg-gray-50"
                  } disabled:cursor-not-allowed`}
                >
                  {page + 1}
                </button>
              );
            })}

            {/* Next button */}
            <button
              onClick={() => handlePageClick(currentPage + 1)}
              disabled={isLast || loading}
              className="relative cursor-pointer inline-flex items-center px-2 py-2 text-gray-400 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Last page button */}
            <button
              onClick={() => handlePageClick(totalPages - 1)}
              disabled={isLast || loading}
              className="relative cursor-pointer inline-flex items-center px-2 py-2 text-gray-400 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Last page"
            >
              <ChevronsRight className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
