import { useState, useRef, useEffect } from "react";
import { X, MessageCircle } from "lucide-react";

const faqData = {
  farmer: [
    {
      q: "How do I create a product?",
      a: "Go to Auction Product from the sidebar and click on Add New Product. Choose with bid or without bid, fill in product details, upload images, and set bid end time if applicable.",
    },
    {
      q: "How do I update a product?",
      a: "Go to Direct Listings from the sidebar, click on the Edit button for the product, update details, and save changes.",
    },
    {
      q: "How can I track my orders?",
      a: "Go to Orders from the sidebar to view and track all your orders.",
    },
  ],
  retailer: [
    {
      q: "How do I buy a product (Auction)?",
      a: "Go to Auction from the sidebar, browse products, and place your bid. You can track your bids in My Bids to see wins, losses, and current status.",
    },
    {
      q: "How do I buy a product directly?",
      a: "Go to Direct Buy from the sidebar, browse available products, and purchase directly without bidding.",
    },
    {
      q: "How can I track my orders?",
      a: "Go to Orders from the sidebar to view and track all your orders.",
    },
    {
      q: "How do I make a payment?",
      a: "Go to Orders, click on Actions for the order you want to pay for, and then click Pay Now.",
    },
    {
      q: "How do I give feedback?",
      a: "Go to Orders, find delivered orders, and click on Give Feedback to submit your review.",
    },
  ],
  admin: [
    {
      q: "How do I register?",
      a: "Click on Get Started, fill in your details and upload your government ID. After admin verification, you’ll receive a login password via email.",
    },
    {
      q: "How do I log in?",
      a: "Click Login and enter your registered email and password.",
    },
  ],
};

export default function FAQChatWidget({ role = "farmer" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedQ, setSelectedQ] = useState(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (widgetRef.current && !widgetRef.current.contains(event.target)) {
        setIsOpen(false);
        setSelectedQ(null);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const toggleWidget = () => {
    setIsOpen(!isOpen);
    setSelectedQ(null);
  };

  const faqs = faqData[role] || [];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!isOpen && (
        <button
          onClick={toggleWidget}
          className="bg-lime-600 cursor-pointer text-white p-4 rounded-full shadow-lg hover:bg-lime-700 transition"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {isOpen && (
        <div
          ref={widgetRef}
          className="w-80 h-[400px] bg-green-100 rounded-xl shadow-xl flex flex-col overflow-hidden"
        >
          <div className="bg-lime-600 cursor-pointer text-white p-4 flex justify-between items-center">
            <span>Help Center</span>
            <button className="cursor-pointer" onClick={toggleWidget}>
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {selectedQ === null ? (
              <ul>
                {faqs.map((faq, idx) => (
                  <li
                    key={idx}
                    className="p-2 cursor-pointer hover:bg-green-50 rounded mb-1"
                    onClick={() => setSelectedQ(faq)}
                  >
                    {faq.q}
                  </li>
                ))}
              </ul>
            ) : (
              <div>
                <button
                  className="text-sm cursor-pointer text-green-600 mb-2"
                  onClick={() => setSelectedQ(null)}
                >
                  &larr; Back
                </button>
                <div className="p-2 bg-gray-50 rounded">{selectedQ.a}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
