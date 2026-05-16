import { useState } from "react";
import { X, Filter } from "lucide-react";

export default function ProductFilter({ onApply }) {
  const [open, setOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
  });

  const isFilterApplied = filters.search || filters.status;

  const applyFilters = () => {
    onApply({
      search: filters.search || null,
      status: filters.status || null,
    });
    setOpen(false);
  };

  const resetFilters = () => {
    const cleared = {
      search: "",
      status: "",
    };
    setFilters(cleared);
    onApply({
      search: null,
      status: null,
    });
  };

  return (
    <>

      <div className="flex gap-3">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-lime-600  text-white rounded-lg shadow hover:bg-lime-700 transition"
        >
          <Filter size={18} />
          Filters
        </button>

        {isFilterApplied && (
          <button
            onClick={resetFilters}
            className="flex  items-center cursor-pointer gap-2 px-4 py-2 bg-gray-100 border rounded-lg hover:bg-gray-200"
          >
            <X size={18} />
            Clear
          </button>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-[360px] bg-white z-50 shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-lg font-semibold">Filter Products</h2>
          <button onClick={() => setOpen(false)}>
            <X className="w-5 cursor-pointer h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Product Name
            </label>
            <input
              type="text"
              placeholder="Search product..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="">All</option>
              <option value="BIDDING_OPEN">Bidding Open</option>
              <option value="BIDDING_CLOSED">Bidding Closed</option>
              <option value="ORDER_CREATED">Order Created</option>
            </select>
          </div>
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t bg-white flex gap-3">
          <button
            onClick={resetFilters}
            className="w-1/2 cursor-pointer border rounded-lg py-2 hover:bg-gray-100"
          >
            Reset
          </button>
          <button
            onClick={applyFilters}
            className="w-1/2 bg-lime-600 cursor-pointer text-white rounded-lg py-2 hover:bg-lime-700"
          >
            Apply
          </button>
        </div>
      </div>
    </>
  );
}
