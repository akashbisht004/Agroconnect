import { useState } from "react";
import { X, Filter } from "lucide-react";

export default function ProductFilter({ onApply }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const applyFilters = () => {
    onApply({
      search: search || null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
    setOpen(false);
  };

  const isFilterApplied = search || minPrice || maxPrice;

  const resetFilters = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    onApply({ search: null, minPrice: null, maxPrice: null });
  };

  return (
    <>
      <div className="flex flex-row  space-x-3">
        <button
          onClick={() => setOpen(true)}
          className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-lime-600 text-white rounded-lg shadow hover:bg-lime-700 transition"
        >
          <Filter size={18} />
          Filters
        </button>

        {isFilterApplied && (
          <button
            onClick={() => resetFilters()}
            className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
          >
            <X size={18} />
            Clear filter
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
        className={`fixed top-0 right-0 h-full w-[350px] bg-white z-50 shadow-lg transform transition-transform duration-300 ${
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
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Price Range
            </label>
            <div className="flex gap-3">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t bg-white flex gap-3">
          <button
            onClick={resetFilters}
            className="w-1/2 border cursor-pointer border-gray-300 rounded-lg py-2 hover:bg-gray-100"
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
