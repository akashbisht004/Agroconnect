import { useState, useEffect } from "react";
import { Package, X } from "lucide-react";
import { api } from "../../lib/api";
import ImageCarousel from "../ImageCarousel";
import Pagination from "../Pagination";

function BidsSection({ sidebarOpen }) {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [bidAmount, setBidAmount] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const modalData = selectedProduct
    ? {
        minBid: selectedProduct.product.minBidAmount,
        highestBid:
          selectedProduct.product.highestBid ||
          selectedProduct.product.minBidAmount,
        myBid: selectedProduct.myBidAmount,
        bidId: selectedProduct.bidId,
        bidEndTime: selectedProduct.product.bidEndTime,
        productId: selectedProduct.product.id,
        position:
          selectedProduct.myBidAmount ===
          (selectedProduct.product.highestBid ||
            selectedProduct.product.minBidAmount)
            ? "LEADING"
            : "TRAILING",
      }
    : null;

  const [type, setType] = useState("LIVE");

  const [pageData, setPageData] = useState({
    page: 0,
    size: 8,
    totalElements: 0,
    totalPages: 0,
    last: false,
  });

  const bidOver = modalData ? isBidOver(modalData.bidEndTime) : false;

  const fetchBids = async (page = 0, size = 8, type = "LIVE") => {
    try {
      setLoading(true);
      const response = await api.get(
        `/retailer/bids?page=${page}&size=${size}&type=${type}`,
      );

      if (response.data.success) {
        // console.log(response.data);
        const pageResponse = response.data.data;
        setBids(pageResponse.content || []);
        setPageData(pageResponse);
      }
    } catch (error) {
      console.error("Error fetching bids:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    fetchBids(newPage, pageData.size, type);
  };

  const handleModifyBid = async (bidId) => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.post(`/retailer/bids/${bidId}`, {
        price: bidAmount,
      });
      // console.log(response);
      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Done",
          text: "Updated bid successfully",
        });
      }

      if (response.status !== 200) {
        throw new Error(response.data?.message || "Something went wrong");
      }
      setSelectedProduct(null);
      fetchBids();
    } catch (error) {
      if (error.response) {
        setErrorMessage(
          error.response.data?.message ||
            error.response.data ||
            "Action not allowed",
        );
      } else {
        setErrorMessage("Network error. Please try again.");
      }
    } finally {
      setLoading(false);
      setBidAmount("");
    }
  };

  function getTimeLeft(diffMs) {
    if (diffMs <= 0) {
      return { hours: 0, minutes: 0, seconds: 0 };
    }
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86400); // 24 * 60 * 60
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds };
  }

  function isBidOver(bidEndTime) {
    return new Date(bidEndTime).getTime() <= Date.now();
  }

  function getBidStatus(bid) {
    const ended = isBidOver(bid.product.bidEndTime);
    const myBid = bid.myBidAmount;
    const highestBid = bid.product.highestBid;

    if (!ended) {
      if (!highestBid || highestBid === 0) return "NO_BIDS";
      return myBid === highestBid ? "LEADING" : "TRAILING";
    }

    return myBid === highestBid ? "WON" : "LOST";
  }

  function Countdown({ bidEndTime }) {
    const [timeLeft, setTimeLeft] = useState({});

    useEffect(() => {
      const end = new Date(bidEndTime.replace(" ", "T")).getTime();

      const interval = setInterval(() => {
        const now = Date.now();
        const diff = end - now;

        setTimeLeft(getTimeLeft(diff));

        if (diff <= 0) {
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }, [bidEndTime]);

    return (
      <span className="font-medium text-red-600">
        {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m{" "}
        {timeLeft.seconds}s
      </span>
    );
  }

  function BidFilter({ value, onChange }) {
    return (
      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => onChange("LIVE")}
          className={`px-4 py-2 rounded-lg text-sm cursor-pointer font-medium transition-all ${
            value === "LIVE"
              ? "bg-lime-600 text-white shadow"
              : "text-gray-600 hover:bg-gray-200"
          }`}
        >
          Live Bids
        </button>

        <button
          onClick={() => onChange("HISTORY")}
          className={`px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition-all ${
            value === "HISTORY"
              ? "bg-lime-600 text-white shadow"
              : "text-gray-600 hover:bg-gray-200"
          }`}
        >
          Past Bids
        </button>
      </div>
    );
  }

  useEffect(() => {
    fetchBids(0, pageData.size, type);
  }, [type]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">My Bids</h2>
        <BidFilter value={type} onChange={setType} />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lime-600"></div>
        </div>
      ) : bids.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Bids Listed
          </h3>
        </div>
      ) : (
        <div className="grid mb-20 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-4 md:gap-6">
          {bids.map((bid) => {
            const status = getBidStatus(bid);

            return (
              <div
                key={bid.bidId}
                className={`bg-white rounded-xl shadow-sm border transition
                ${
                  status === "LEADING"
                    ? "border-green-400 shadow-green-100"
                    : status === "TRAILING"
                      ? "border-red-400"
                      : "border-gray-200"
                }
              `}
              >
                <ImageCarousel images={bid.product.images} />

                <div className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-800">
                      {bid.product.name}
                    </h3>

                    {/* POSITION BADGE */}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${
                        status === "LEADING"
                          ? "bg-green-100 text-green-700"
                          : status === "TRAILING"
                            ? "bg-red-100 text-red-700"
                            : status === "WON"
                              ? "bg-blue-100 text-blue-700"
                              : status === "LOST"
                                ? "bg-gray-200 text-gray-600"
                                : "bg-gray-100 text-gray-500"
                      }
                    `}
                    >
                      {status === "LEADING" && "You’re Leading"}
                      {status === "TRAILING" && "You’re Trailing"}
                      {status === "WON" && "You Won"}
                      {status === "LOST" && "You Lost"}
                      {status === "NO_BIDS" && "No bids yet"}
                    </span>
                  </div>

                  {/* Bid info */}
                  <p className="text-sm">
                    Your Bid: <strong>₹{bid.myBidAmount}</strong>
                  </p>

                  <p className="text-sm text-gray-600">
                    Highest Bid: ₹{bid.product.highestBid || "—"}
                  </p>

                  {/* EXTRA UX: show difference */}
                  {status === "TRAILING" && (
                    <p className="text-xs text-red-600">
                      Need ₹{bid.product.highestBid - bid.myBidAmount + 1} more
                      to lead
                    </p>
                  )}

                  <div
                    className="text-center text-lime-500 hover:text-lime-600 cursor-pointer"
                    onClick={() => setSelectedProduct(bid)}
                  >
                    View Details
                  </div>
                </div>
              </div>
            );
          })}

          {selectedProduct && modalData && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-5">
                {/* Header */}
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold">
                    {selectedProduct.product.name}
                  </h3>
                  <button
                    className="cursor-pointer"
                    onClick={() => setSelectedProduct(null)}
                  >
                    <X />
                  </button>
                </div>

                {/* Images */}
                <ImageCarousel images={selectedProduct.product.images} />

                {/* Status badge */}
                <div className="flex gap-2 items-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      bidOver
                        ? modalData.position === "LEADING"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-200 text-gray-600"
                        : modalData.position === "LEADING"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {bidOver
                      ? modalData.position === "LEADING"
                        ? "You Won "
                        : "You Lost"
                      : modalData.position === "LEADING"
                        ? "You’re Leading"
                        : "You’re Trailing"}
                  </span>
                </div>

                {/* Product info */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <p>
                    <strong>Quantity:</strong>{" "}
                    {selectedProduct.product.quantity}
                  </p>
                  <p>
                    <strong>Address:</strong> {selectedProduct.product.address}
                  </p>
                  <p>
                    <strong>Min Bid:</strong> ₹{modalData.minBid}
                  </p>
                  <p>
                    <strong>Highest Bid:</strong> ₹{modalData.highestBid}
                  </p>
                </div>

                {!bidOver && (
                  <p className="text-sm">
                    <strong>Bid Ends In:</strong>{" "}
                    <Countdown
                      bidEndTime={selectedProduct.product.bidEndTime}
                    />
                  </p>
                )}

                {/* Validation message */}
                {modalData.position === "TRAILING" && !bidOver && (
                  <p className="text-sm text-red-600">
                    Enter at least ₹{modalData.highestBid + 1} to lead
                  </p>
                )}

                {errorMessage && (
                  <div className="rounded-md border border-red-500 bg-red-50 p-3 text-sm text-red-700">
                    {errorMessage}
                  </div>
                )}

                {/* Bid input */}
                {!bidOver && (
                  <>
                    <input
                      type="number"
                      min={modalData.highestBid + 1}
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={`Min ₹${modalData.highestBid + 1}`}
                      className="w-full border rounded px-3 py-2"
                    />

                    <button
                      onClick={() => handleModifyBid(modalData.productId)}
                      disabled={
                        loading || Number(bidAmount) < modalData.highestBid + 1
                      }
                      className={`w-full px-4 py-2 rounded text-white ${
                        loading || Number(bidAmount) < modalData.highestBid + 1
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700 cursor-pointer"
                      }`}
                    >
                      {loading ? "Submitting..." : "Update Bid"}
                    </button>
                  </>
                )}

                {bidOver && (
                  <div
                    className={`text-center text-lg font-semibold ${
                      modalData.position === "LEADING"
                        ? "text-blue-600"
                        : "text-gray-600"
                    }`}
                  >
                    {modalData.position === "LEADING"
                      ? " Congratulations! You won this bid."
                      : " This bid was won by another retailer."}
                  </div>
                )}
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

export default BidsSection;
