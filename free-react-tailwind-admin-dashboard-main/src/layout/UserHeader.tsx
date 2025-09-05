import { useEffect, useRef, useState } from "react";
import { Link } from "react-router"; // nếu muốn click logo về trang chủ
import QRImage from "../assets/img/QR.png";

const UserHeader: React.FC = () => {
  const [isQrOpen, setQrOpen] = useState(false);

  const toggleQrPopup = () => {
    setQrOpen(!isQrOpen);
  };

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      <div className="flex items-center justify-between px-4 py-2 lg:px-6">
        {/* Logo / Brand */}
        <div className="text-lg font-bold whitespace-nowrap">
          AM Tea - Juice
        </div>

        {/* Right Section: Cart + QR */}
        <div className="flex items-center gap-2">
          {/* Cart Button */}
          <Link
            to="/orders"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m5-9l2 9"
              />
            </svg>
          </Link>

          {/* QR Button */}
          <button
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={toggleQrPopup}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4h6v6H4V4zm0 10h6v6H4v-6zm10-10h6v6h-6V4zm0 10h6v6h-6v-6z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* QR Popup to giữa màn hình */}
      {isQrOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-md p-6 pointer-events-auto w-150 h-150 flex flex-col items-center justify-center">
            <div className="text-center text-lg font-semibold mb-4">Scan QR Code</div>
            <img src={QRImage} alt="QR Code" className="w-90 h-90 mb-4" />
            <button
              onClick={toggleQrPopup}
              className="w-full py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default UserHeader;
