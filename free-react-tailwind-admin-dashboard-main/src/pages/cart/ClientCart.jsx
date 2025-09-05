import { useEffect, useState } from "react";
import { Button } from "reactstrap";
import { useToast } from "../../contexts/ToastProvider";

function ClientCart({ tableId, onConfirm }) {
  const cartKey = `cart_${tableId}`;
  const { showToast } = useToast();
  const [cart, setCart] = useState([]);

  // Lấy giỏ hàng chưa xác nhận
  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem(cartKey)) || [];
    setCart(storedCart.filter(item => !item.confirmed));
  }, [cartKey]);

  const handleDelete = (index) => {
    const updated = cart.filter((_, i) => i !== index);
    setCart(updated);
    localStorage.setItem(cartKey, JSON.stringify(updated));
    showToast("Đã xóa món khỏi giỏ!", "success", 1000);
  };

  const handleConfirmClick = () => {
  try {
    // 🚀 Báo cho cha biết để reload ServerCart
    if (onConfirm) onConfirm(cart);

    // Xóa cart local
    setCart([]);
    localStorage.setItem(cartKey, JSON.stringify([]));

    showToast("Đã xác nhận đơn hàng!", "success", 1000);
  } catch (err) {
    showToast(`Xác nhận thất bại: ${err.message}`, "danger", 2000);
  }
};


  // Tính tổng tạm tính
  const total = cart.reduce((sum, item) => {
    // Tổng tiền topping chỉ tính theo số lượng topping, không nhân với số lượng sản phẩm
    const toppingsPrice = (item.toppings || []).reduce(
      (tSum, t) => tSum + (t.price || 0) * (t.quantity || 1),
      0
    );
    return sum + (item.price * item.quantity) + toppingsPrice;
  }, 0);

  return (
    <div style={{ padding: "10px" }}>
      <h4 style={{ marginBottom: "15px" }}>📝 Thực đơn đã chọn (chưa xác nhận)</h4>

      {cart.map((item, i) => {
        const toppingsPrice = (item.toppings || []).reduce(
          (tSum, t) => tSum + (t.price || 0) * (t.quantity || 1),
          0
        );
        // Tổng dòng = (giá sản phẩm × số lượng) + tổng topping
        const itemTotal = (item.price * item.quantity) + toppingsPrice;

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
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong>{item.productName}</strong>
                {item.sizeName && (
                  <span style={{ fontSize: "0.9em", color: "#777" }}>Size: {item.sizeName}</span>
                )}
              </div>

              <span>
                {item.price.toLocaleString()}₫ x {item.quantity}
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
                    ({t.price.toLocaleString()}₫)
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
              <Button size="sm" color="danger" onClick={() => handleDelete(i)}>Xóa</Button>
            </div>
          </div>
        );
      })}

      {/* Tổng tạm tính */}
      {cart.length > 0 && (
        <div style={{ marginTop: "15px" }}>
          <div style={{ fontWeight: "bold", fontSize: "1.1em" }}>
            Tổng tạm tính: {total.toLocaleString()}₫
          </div>
          <Button
            color="primary"
            style={{ marginTop: "10px", width: "100%" }}
            onClick={handleConfirmClick}
          >
            Xác nhận
          </Button>
        </div>
      )}
    </div>
  );
}

export default ClientCart;
