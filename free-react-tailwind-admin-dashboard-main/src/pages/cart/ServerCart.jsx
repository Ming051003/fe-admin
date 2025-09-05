import { useEffect, useState } from "react";
import { Button } from "reactstrap";
import { useToast } from "../../contexts/ToastProvider";

function ServerCart({ orderId, reload ,onDone }) {
  const { showToast } = useToast();
  const [cart, setCart] = useState([]);

  // Lấy URL từ biến môi trường
  const API_BASE = process.env.REACT_APP_BASE_API;

  // Lấy chi tiết đơn hàng từ API khi orderId thay đổi
  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/order/${orderId}/details`);
        if (!res.ok) throw new Error(`Lỗi khi lấy dữ liệu: ${res.status}`);

        const data = await res.json();
        setCart(data);
      } catch (error) {
        showToast(`Không lấy được dữ liệu đơn hàng: ${error.message}`, "danger", 3000);
      }
    };

    if (orderId) fetchOrderDetails();
  }, [orderId, reload]);

  // Tính tổng tiền toàn bộ đơn
  const total = cart.reduce((sum, item) => {
    // Tổng tiền topping chỉ tính theo số lượng topping, không nhân với số lượng sản phẩm
    const toppingsPrice = (item.toppings || []).reduce(
      (tSum, t) => tSum + (t.extraPrice || 0) * (t.quantity || 1),
      0
    );
    return sum + (item.unitPrice * (item.quantity || 1)) + toppingsPrice;
  }, 0);

  return (
    <div style={{ padding: "10px" }}>
      <h4 style={{ marginBottom: "15px" }}>✅ Thực đơn đã xác nhận</h4>

      {cart.length === 0 && <p>Chưa có món nào trong đơn.</p>}

      {cart.map((item, i) => {
        const toppingsPrice = (item.toppings || []).reduce(
          (tSum, t) => tSum + (t.extraPrice || 0) * (t.quantity || 1),
          0
        );
        // Tổng dòng = (giá sản phẩm × số lượng) + tổng topping
       const itemTotal = ((item.unitPrice ?? 0) * (item.quantity ?? 1)) + toppingsPrice;

        return (
          <div
            key={i}
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "8px",
              padding: "10px",
              marginBottom: "10px",
              background: "#fff"
            }}
          >


            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong>{item.productName}</strong>
                {item.sizeName && (
                  <span style={{ fontSize: "0.9em", color: "#777" }}>Size: {item.sizeName}</span>
                )}
              </div>
              <span>
                {(item.unitPrice ?? 0).toLocaleString()}₫ x {item.quantity ?? 0}
              </span>
            </div>



            {item.toppings && item.toppings.length > 0 && (
              <div style={{ fontSize: "0.9em", color: "#555", marginTop: "5px" }}>
                Topping:
                {item.toppings.map((t, idx) => (
                  <div key={idx} style={{ marginLeft: "10px" }}>
                    - {t.toppingName}
                    {t.quantity > 1 ? ` x${t.quantity}` : ""} 
                    {" "}
                    ({(t.extraPrice ?? 0).toLocaleString()}₫)
                  </div>
                ))}
              </div>
            )}

            {item.note && item.note.trim() !== "" && (
              <div style={{ fontSize: "0.9em", color: "#555", marginTop: "5px", fontStyle: "italic" }}>
                Ghi chú: {item.note}
              </div>
            )}


            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
              <strong>Tổng: {itemTotal.toLocaleString()}₫</strong>
            </div>
          </div>
        );
      })}

      {cart.length > 0 && (
        <>
          <div style={{ fontWeight: "bold", fontSize: "1.2em", marginTop: "15px" }}>
            Tổng đơn: {total.toLocaleString()}₫
          </div>

          <Button
            color="success"
            onClick={onDone} // Đúng là gọi prop onDone
            style={{ marginTop: "10px", width: "100%" }}
          >
            Hoàn thành
          </Button>
        </>
      )}
    </div>
  );
}

export default ServerCart;