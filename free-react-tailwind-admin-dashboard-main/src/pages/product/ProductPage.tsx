import { useEffect, useState } from "react";
import { Button, Card, CardBody, CardText, CardTitle } from "reactstrap";
import { useToast } from "../../context/ToastProvider";

interface Category {
  categoryId: string;
  categoryName: string;
}

interface Product {
  productId: string;
  productName: string;
  quantity: number;
  toppings: string[];
  price: number;
  sizeId?: string;
  sizeName?: string;
  imageUrl?: string;
}

interface ProductPageProps {
  tableId?: string;
}

const ProductPage: React.FC<ProductPageProps> = ({ tableId: propTableId }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [columns, setColumns] = useState(2);
  const [maxItems, setMaxItems] = useState<number | undefined>(14);
  const [sidebarWidth, setSidebarWidth] = useState(220); // desktop default

  const { showToast } = useToast();
  const tableId = propTableId || localStorage.getItem("currentTable") || "";

  // Xác định chiều ngang sidebar dựa theo màn hình
  const updateGridConfig = () => {
    if (window.innerWidth >= 1200) {
      setColumns(6);
      setMaxItems(undefined);
      setSidebarWidth(220); // desktop
    } else if (window.innerWidth >= 768) {
      setColumns(3);
      setMaxItems(undefined);
      setSidebarWidth(180); // tablet
    } else {
      setColumns(2);
      setMaxItems(14);
      setSidebarWidth(140); // mobile: tăng chiều ngang để chữ category đủ
    }
  };


  useEffect(() => {
    updateGridConfig();
    window.addEventListener("resize", updateGridConfig);
    return () => window.removeEventListener("resize", updateGridConfig);
  }, []);

  useEffect(() => {
    fetch(`https://localhost:7057/api/v1/category/GetCategoryPage`)
      .then((res) => res.json())
      .then((data) => {
        const items: Category[] = data?.data?.items || [];
        setCategories([{ categoryId: "all", categoryName: "All" }, ...items]);
      })
      .catch((err) => console.error("Lỗi lấy category:", err));
  }, []);

  useEffect(() => {
    const categoryParam = selectedCategory !== "all" ? `?categoryId=${selectedCategory}` : "";
    setLoading(true);
    setError("");

    fetch(`https://localhost:7057/api/v1/product/GetProductPageByCategory${categoryParam}`)
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        const items: Product[] = data?.data?.items || [];
        setProducts(items);
        setCurrentPage(1);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setProducts([]);
        setLoading(false);
      });
  }, [selectedCategory]);

  const addToCart = (product: Product) => {
    if (!tableId) {
      showToast("⚠️ Bạn chưa chọn bàn!", "error", 3000);
      return;
    }

    if (!product.sizeId || product.sizeId === "00000000-0000-0000-0000-000000000000") {
      showToast("❌ Sản phẩm chưa có thông tin size!", "error", 2000);
      return;
    }

    const cartKey = `cart_${tableId}`;
    const currentCart: Product[] = JSON.parse(localStorage.getItem(cartKey) || "[]");

    const existingIndex = currentCart.findIndex(
      (item) => item.productId === product.productId && item.sizeId === product.sizeId
    );

    if (existingIndex !== -1) {
      currentCart[existingIndex].quantity += 1;
      showToast(`➕ Đã tăng số lượng ${product.productName}`, "success", 1000);
    } else {
      currentCart.push({
        productId: product.productId,
        productName: product.productName,
        price: product.price,
        sizeId: product.sizeId,
        sizeName: product.sizeName || "",
        quantity: 1,
        toppings: [],
      });
      showToast(`Đã thêm ${product.productName} vào giỏ của bàn!`, "success", 1000);
    }

    localStorage.setItem(cartKey, JSON.stringify(currentCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const indexOfLastProduct = currentPage * 10;
  const indexOfFirstProduct = indexOfLastProduct - 10;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const displayedProducts = maxItems ? currentProducts.slice(0, maxItems) : currentProducts;
  const totalPages = Math.ceil(products.length / 10);

  if (loading) return <p style={{ padding: 20 }}>Đang tải dữ liệu...</p>;
  if (error) return <p style={{ padding: 20, color: "red" }}>Lỗi: {error}</p>;
  if (!products.length) return <p style={{ padding: 20 }}>Không có sản phẩm nào.</p>;

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      {/* Sidebar */}
      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: sidebarWidth,
          marginTop: "6vh",
          backgroundColor: "#1a1a1a",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          boxShadow: "2px 0 6px rgba(0,0,0,0.1)",
          zIndex: 1000,
        }}
      >
        {categories.map((c) => (
          <div
            key={c.categoryId}
            onClick={() => setSelectedCategory(c.categoryId)}
            style={{
              padding: "10px 15px",
              cursor: "pointer",
              fontWeight: selectedCategory === c.categoryId ? "bold" : "normal",
              fontSize: sidebarWidth > 140 ? 14 : 12, // chữ to hơn nếu đủ rộng
              background: selectedCategory === c.categoryId ? "#ff5722" : "transparent",
              color: selectedCategory === c.categoryId ? "#fff" : "#ddd",
              borderRadius: "6px",
              transition: "all 0.3s",
              borderLeft: selectedCategory === c.categoryId ? "4px solid #ff5722" : "none",
              textAlign: "center",
            }}
          >
            {c.categoryName}
          </div>
        ))}
      </aside>


      {/* Product grid */}
      <main style={{ flexGrow: 1, padding: 20, marginLeft: sidebarWidth }}>
        <div
          style={{
            display: "grid",
            gap: 12,
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
          }}
        >
          {displayedProducts.map((p) => (
            <Card key={p.productId} style={{ cursor: "pointer", borderRadius: 10, overflow: "hidden" }}>
              <img
                src={p.imageUrl || "https://via.placeholder.com/180x130?text=No+Image"}
                alt={p.productName}
                style={{ width: "100%", height: 150, objectFit: "cover" }} // mobile sản phẩm to hơn
              />
              <CardBody style={{ padding: 8 }}>
                <CardTitle tag="h6" style={{ fontSize: 14, fontWeight: "bold", marginBottom: 3 }}>
                  {p.productName}
                </CardTitle>
                <CardText style={{ fontSize: 12, color: "#555", marginBottom: 8 }}>
                  {p.price?.toLocaleString() || 0} VND
                </CardText>
                <Button
                  color="primary"
                  style={{
                    width: "100%",
                    borderRadius: 5,
                    fontSize: 12,
                    padding: "4px 0",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(p);
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#ff0000ff", // màu bọc quanh chữ
                      color: "#fff",
                      padding: "2px 6px",
                      borderRadius: 4,
                      fontWeight: "bold",
                    }}
                  >
                    ➕ Thêm vào giỏ
                  </span>
                </Button>

              </CardBody>
            </Card>
          ))}
        </div>

        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 20, gap: 5 }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                color="secondary"
                style={{ borderRadius: 5 }}
                onClick={() => setCurrentPage(page)}
                active={currentPage === page}
              >
                {page}
              </Button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductPage;
