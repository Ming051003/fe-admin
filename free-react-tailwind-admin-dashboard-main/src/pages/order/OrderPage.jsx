import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BackButton from "../../components/common/BackButton";
import { useToast } from "../../contexts/ToastProvider";
import ClientCart from "../../pages/cart/ClientCart";
import ServerCart from "../../pages/cart/ServerCart";



function OrderPage() {
  const tableId = localStorage.getItem("currentTable");
  const { showToast } = useToast();
  const [orderId, setOrderId] = useState(null);
  const [reload, setReload] = useState(false); // 🔥 Thêm state reload
  const navigate = useNavigate();

  // Lấy URL từ biến môi trường
  const API_BASE = process.env.REACT_APP_BASE_API;

  useEffect(() => {
    const fetchPendingOrder = async () => {
      const res = await fetch(`${API_BASE}/api/v1/order/table/${tableId}/pending`);
      if (res.ok) {
        const data = await res.json();
        if (data.orderId) setOrderId(data.orderId);
      }
    };
    if (tableId) fetchPendingOrder();
  }, [tableId]);

  const handleConfirm = async (items) => {
    if (!orderId) {
      // Create new order
      const payload = {
        tableId,
        customerId: "D7A4CD78-A825-4069-BDE0-03F3DF8F81F2", 
        orderDetails: items.map(i => ({
          productId: i.productId,
          sizeId: i.sizeId || null,
          quantity: i.quantity,
          toppings: (i.toppings || []).map(t => ({
            toppingId: t.toppingId,
            quantity: t.quantity || 1
          })),
          note: i.note || ""
        }))
      };
      const res = await fetch(`${API_BASE}/api/v1/order/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setOrderId(data.orderId);
        showToast("✅ Order created!", "success", 1000);
        setReload(prev => !prev); // 🔥 trigger reload
      }
    } else {
      // Add details to existing order
      const res = await fetch(`${API_BASE}/api/v1/order/${orderId}/add-details`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items.map(i => ({
          productId: i.productId,
          sizeId: i.sizeId || null,
          quantity: i.quantity,
          toppings: (i.toppings || []).map(t => ({
            toppingId: t.toppingId,
            quantity: t.quantity || 1
          })),
          note: i.note || "" 
        })))
      });
      if (res.ok) {
        showToast("✅ Items added!", "success", 1000);
        setReload(prev => !prev); 

      }
    }
  };

    const handleDone = async () => {
    const res = await fetch(`${API_BASE}/api/v1/order/${orderId}/complete`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Status: "completed" }) // Thêm body đúng yêu cầu
    });
    if (res.ok) {
      showToast("✅ Order completed!", "success", 1000);
      localStorage.removeItem(`cart_${tableId}`);
      setOrderId(null);
      navigate("/");
    } else {
      const err = await res.json();
      showToast(`❌ ${err.title || "Lỗi hoàn thành đơn hàng!"}`, "danger", 2000);
    }
  };

    return (
    <div
      style={{
        display: "flex",
        flexDirection: "column", // mobile mặc định hiển thị dọc
        gap: "20px",
        minHeight: "100vh",
        boxSizing: "border-box",
        overflowX: "hidden",      // không cho tràn ngang
        maxWidth: "100%",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <div>
        <BackButton />
      </div>

      {/* Giỏ hàng chưa xác nhận */}
      <div
        style={{
          flex: 1,
          minWidth: 0,              // tránh tràn ngang trong flex
          borderBottom: "2px solid #eee",
          padding: "10px",
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <ClientCart tableId={tableId} onConfirm={handleConfirm} />
      </div>

      {/* Giỏ hàng đã xác nhận */}
      <div
        style={{
          flex: 1,
          minWidth: 0,              // tránh tràn ngang
          padding: "10px",
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {orderId && (
          <ServerCart orderId={orderId} reload={reload} onDone={handleDone} />
        )}
      </div>
    </div>
  );


}

export default OrderPage;
