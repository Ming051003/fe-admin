import { useEffect, useState } from "react";
import { Button } from "reactstrap";
import BackButton from "../../components/common/BackButton";
import { useToast } from "../../context/ToastProvider";

// Interfaces
interface ProductPrice {
  productPriceId: string;
  sizeId: string;
  sizeName: string;
  price: number;
  unitPrice?: number;
}

interface Topping {
  toppingId: string;
  toppingName: string;
  extraPrice: number;
  isAvailable: boolean;
  quantity?: number;
}

interface CartItem {
  productId: string;
  productName: string;
  sizeId: string;
  sizeName: string;
  price: number;
  quantity: number;
  toppings: Topping[];
  note?: string;

}

interface Product {
  productId: string;
  productName: string;
  description?: string;
  imageUrl?: string;
  isAvailable: boolean;
  categoryId: string;
  categoryName?: string;
  // For products with multiple sizes/prices
  productPrices?: ProductPrice[];
}

interface ProductDetailProps {
  id: string;
  tableId?: string;
  cartItem?: CartItem;
  cartIndex?: number;
  apiBase: string;
}

const ProductDetail: React.FC<ProductDetailProps> = ({
  id,
  tableId: propTableId,
  cartItem,
  cartIndex,
  apiBase
}) => {
  const { showToast } = useToast();
  const tableId = propTableId || localStorage.getItem("currentTable") || "";

  const [product, setProduct] = useState<Product | null>(null);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [quantity, setQuantity] = useState(cartItem ? cartItem.quantity : 1);
  const [selectedPrice, setSelectedPrice] = useState<ProductPrice | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<Topping[]>(cartItem ? cartItem.toppings : []);
  const [note, setNote] = useState(cartItem ? cartItem.note : "");

  useEffect(() => {
    if (tableId) localStorage.setItem("currentTable", tableId);

    // Lấy chi tiết sản phẩm
    fetch(`${apiBase}/api/v1/product/GetProductInfo/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((resData) => {
        const productData: Product = resData?.data?.data;
        if (!productData) throw new Error("Dữ liệu sản phẩm không hợp lệ!");
        setProduct(productData);

        if (productData.productPrices?.length) {
          const defaultPrice = cartItem
            ? productData.productPrices.find((pp) => pp.sizeId === cartItem.sizeId) || productData.productPrices[0]
            : productData.productPrices[0];
          setSelectedPrice(defaultPrice);
        }
      })
      .catch((err) => showToast(`Lỗi tải sản phẩm: ${err.message}`, "error", 2000));

    // Lấy topping
    fetch(`${apiBase}/api/Topping`)
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data: Topping[]) => setToppings(data.filter(t => t.isAvailable)))
      .catch((err) => showToast(`Lỗi tải topping: ${err.message}`, "error", 2000));
  }, [id, tableId, apiBase, cartItem, showToast]);

  if (!product) return <p style={{ padding: 20 }}>Đang tải chi tiết sản phẩm...</p>;

  const basePrice = selectedPrice?.unitPrice ?? selectedPrice?.price ?? 0;
  const productTotal = basePrice * quantity;
  const toppingTotal = selectedToppings.reduce((sum, t) => sum + (t.extraPrice || 0) * (t.quantity || 1), 0);
  const totalPrice = productTotal + toppingTotal;

  const toggleTopping = (topping: Topping) => {
    setSelectedToppings((prev) => {
      const exists = prev.find((x) => x.toppingId === topping.toppingId);
      return exists
        ? prev.filter((x) => x.toppingId !== topping.toppingId)
        : [...prev, { ...topping, quantity: 1 }];
    });
  };

  const updateToppingQuantity = (toppingId: string, newQty: number) => {
    setSelectedToppings((prev) =>
      prev.map((t) => (t.toppingId === toppingId ? { ...t, quantity: Math.max(1, newQty) } : t))
    );
  };

  const isSameItem = (a: CartItem, b: CartItem) => {
    const toppingsA = a.toppings || [];
    const toppingsB = b.toppings || [];
    if (a.productId !== b.productId || a.sizeId !== b.sizeId) return false;
    if ((a.note || "").trim() !== (b.note || "").trim()) return false;
    if (toppingsA.length !== toppingsB.length) return false;
    const sortedA = [...toppingsA].sort((x, y) => x.toppingId.localeCompare(y.toppingId));
    const sortedB = [...toppingsB].sort((x, y) => x.toppingId.localeCompare(y.toppingId));
    return sortedA.every((t, i) => t.toppingId === sortedB[i].toppingId && t.quantity === sortedB[i].quantity);
  };

  const handleAddToCart = () => {
    if (!tableId) {
      showToast("⚠️ Bạn chưa chọn bàn!", "error", 2000);
      return;
    }
    if (!selectedPrice) {
      showToast("⚠️ Vui lòng chọn size!", "error", 2000);
      return;
    }

    const cartKey = `cart_${tableId}`;
    const currentCart: CartItem[] = JSON.parse(localStorage.getItem(cartKey) || "[]");

    const newItem = {
      productId: product.productId,
      productName: product.productName,
      sizeId: selectedPrice.sizeId,
      sizeName: selectedPrice.sizeName,
      price: Number(selectedPrice.unitPrice ?? selectedPrice.price ?? 0),
      quantity: quantity || 1,
      toppings: selectedToppings.map((t) => ({
        toppingId: t.toppingId,
        toppingName: t.toppingName,
        extraPrice: Number(t.extraPrice) || 0,  // thêm extraPrice
        isAvailable: t.isAvailable ?? true,     // thêm isAvailable
        quantity: t.quantity || 1,
      })),
      note: note || "",
    };


    const existingIndex = currentCart.findIndex((item) => isSameItem(item, newItem));
    const updatedCart = [...currentCart];

    if (existingIndex !== -1) {
      const exist = { ...updatedCart[existingIndex] };
      exist.quantity += newItem.quantity;
      const toppingMap: Record<string, Topping> = {};
      exist.toppings.forEach((t) => (toppingMap[t.toppingId] = { ...t }));
      newItem.toppings.forEach((t) => {
        if (toppingMap[t.toppingId]) toppingMap[t.toppingId].quantity! += t.quantity!;
        else toppingMap[t.toppingId] = { ...t };
      });
      exist.toppings = Object.values(toppingMap);
      updatedCart[existingIndex] = exist;
      showToast(`Đã cộng dồn ${product.productName} vào giỏ hàng!`, "success", 1000);
    } else {
      updatedCart.push(newItem);
      showToast(`Đã thêm ${product.productName} vào giỏ hàng!`, "success", 1000);
    }

    localStorage.setItem(cartKey, JSON.stringify(updatedCart));
  };

  return (
    <div className="product-detail-container">
      <BackButton />

      <div className="product-detail-img">
        <img
          src={product.imageUrl || "https://via.placeholder.com/500x500?text=No+Image"}
          alt={product.productName}
          style={{ width: "100%", borderRadius: 12, objectFit: "cover" }}
        />
      </div>

      <div className="product-detail-content">
        <h2>{product.productName}</h2>
        <p style={{ color: "#555" }}>{product.description}</p>

        {(product.productPrices?.length ?? 0) > 0 && (
          <div>
            <p style={{ fontWeight: "bold" }}>Chọn Size:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {product.productPrices?.map((pp) => (
                <label
                  key={pp.productPriceId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#f7f7f7",
                    borderRadius: 6,
                    padding: "6px 12px",
                    cursor: "pointer",
                    fontSize: 15,
                  }}
                >
                  <input
                    type="radio"
                    name="size"
                    checked={selectedPrice?.productPriceId === pp.productPriceId}
                    onChange={() => setSelectedPrice(pp)}
                    style={{ marginRight: 6 }}
                  />
                  {pp.sizeName} - {pp.price.toLocaleString()} VND
                </label>
              ))}
            </div>
          </div>
        )}

        {toppings.length > 0 && (
          <div>
            <p style={{ fontWeight: "bold" }}>Chọn Topping:</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {toppings.map((t) => {
                const selected = selectedToppings.find((x) => x.toppingId === t.toppingId);
                return (
                  <div
                    key={t.toppingId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      background: "#f7f7f7",
                      borderRadius: 6,
                      padding: "6px 10px",
                      gap: 10,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={!!selected}
                      onChange={() => toggleTopping(t)}
                      style={{ marginRight: 4 }}
                    />
                    <span style={{ flex: 1, fontSize: 15 }}>
                      {t.toppingName}
                      {t.extraPrice > 0 && (
                        <span style={{ color: "#388e3c", fontWeight: 500 }}>
                          {" "}(+{t.extraPrice.toLocaleString()} VND)
                        </span>
                      )}
                    </span>
                    {selected && (
                      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                        <Button
                          size="sm"
                          color="secondary"
                          style={{ minWidth: 28, padding: 0 }}
                          onClick={() =>
                            updateToppingQuantity(t.toppingId, (selected.quantity || 1) - 1)
                          }
                        >
                          -
                        </Button>
                        <span style={{ minWidth: 18, textAlign: "center" }}>{selected.quantity}</span>
                        <Button
                          size="sm"
                          color="secondary"
                          style={{ minWidth: 28, padding: 0 }}
                          onClick={() =>
                            updateToppingQuantity(t.toppingId, (selected.quantity || 1) + 1)
                          }
                        >
                          +
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p>Số lượng:</p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Button color="secondary" style={{ minWidth: 36, fontSize: 18 }} onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</Button>
            <span style={{ fontSize: 18, minWidth: 24, textAlign: "center" }}>{quantity}</span>
            <Button color="secondary" style={{ minWidth: 36, fontSize: 18 }} onClick={() => setQuantity(q => q + 1)}>+</Button>
          </div>
        </div>

        <div>
          <p>Ghi chú:</p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nhập ghi chú cho món..."
            style={{ width: "100%", minHeight: 60, borderRadius: 6, border: "1px solid #ccc", padding: 8, fontSize: 14, resize: "vertical" }}
          />
        </div>

        <div style={{ marginTop: 14, fontWeight: "bold", color: "#388e3c", fontSize: 20, background: "#e8f5e9", borderRadius: 8, padding: "10px 0 10px 12px" }}>
          Tổng: {totalPrice.toLocaleString()} VND
        </div>

        <Button
          color="primary"
          style={{ marginTop: 18, width: "100%", fontSize: 18, padding: "12px 0", borderRadius: 8, fontWeight: 600, letterSpacing: 1 }}
          onClick={handleAddToCart}
        >
          {cartIndex !== undefined ? "Cập nhật giỏ hàng" : "Thêm vào giỏ hàng"}
        </Button>
      </div>
    </div>
  );
};

export default ProductDetail;
