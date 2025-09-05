import { ArrowLeft } from "lucide-react";

function BackButton() {
  const goBack = () => {
    window.history.back();
  };

  return (
    <button
      onClick={goBack}
      className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 absolute top-2 left-2"
    >
      <ArrowLeft size={20} />
    </button>
  );
}

export default BackButton;
