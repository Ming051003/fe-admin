import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { useEffect, useState } from "react";
import Badge from "../../ui/badge/Badge";

interface Product {
  productId: string;
  productName: string;
  categoryName: string;
  sizeName: string;
  price: number;
  isAvailable: boolean;
  imageUrl: string;
  createdAt: string;
}

export default function BasicTableOne() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null); 

  // Pagination state
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;

  const [totalCount, setTotalCount] = useState(0);

  // Fetch data
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://localhost:7057/api/v1/product/GetProductPricePage?pageIndex=${pageIndex}&pageSize=${pageSize}`
        );
        const json = await res.json();
        console.log("API:", json);

        const data = json.data?.items || [];
        setProducts(data);
        setTotalCount(json.data?.totalCount || 0);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Lỗi khi tải dữ liệu sản phẩm");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [pageIndex, pageSize]);

  // Tổng số trang
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

  // Handlers
  const handlePrev = () => setPageIndex((old) => Math.max(old - 1, 0));
  const handleNext = () => setPageIndex((old) => Math.min(old + 1, pageCount - 1));
  const handleViewMore = (productId: string) => {
    console.log(`View more for product ID: ${productId}`);
    setActiveMenu(null); // Đóng menu sau khi chọn
    // Thêm logic xem chi tiết sản phẩm tại đây
  };
  const handleDelete = (productId: string) => {
    console.log(`Delete product ID: ${productId}`);
    setActiveMenu(null); // Đóng menu sau khi chọn
    // Thêm logic xóa sản phẩm tại đây
  };

  // Xử lý click ra ngoài để đóng menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (activeMenu && !target.closest(".dropdown-menu")) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeMenu]);

  // Loading state
  if (loading) return <p className="p-4">Loading...</p>;
  if (error)
    return (
      <div className="p-4 text-red-500">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-2 text-blue-500 underline"
        >
          Thử lại
        </button>
      </div>
    );

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      {/* Table */}
      <div className="max-w-full overflow-x-auto">
        <Table className="w-full table-fixed border-collapse">
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              <TableCell
                isHeader
                className="w-[40%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Products
              </TableCell>
              <TableCell
                isHeader
                className="w-[20%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Category
              </TableCell>
              <TableCell
                isHeader
                className="w-[10%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Size
              </TableCell>
              <TableCell
                isHeader
                className="w-[15%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="w-[15%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Price
              </TableCell>
              <TableCell
                isHeader
                className="w-[15%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                Created At
              </TableCell>
              <TableCell
                isHeader
                className="w-[5%] px-5 py-3 text-gray-500 text-xs text-left"
              >
                <span className="sr-only">Actions</span>
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {products.map((product) => (
              <TableRow key={product.productId}>
                <TableCell className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      className="w-10 h-10 rounded-full object-cover"
                      src={product.imageUrl || "/images/default.jpg"}
                      alt={product.productName}
                    />
                    <span className="font-medium">{product.productName}</span>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3">{product.categoryName}</TableCell>
                <TableCell className="px-4 py-3">{product.sizeName}</TableCell>
                <TableCell className="px-4 py-3">
                  <Badge size="sm" color={product.isAvailable ? "success" : "error"}>
                    {product.isAvailable ? "In Stock" : "Out of Stock"}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 py-3">
                  {product.price.toLocaleString()} đ
                </TableCell>
                <TableCell className="px-4 py-3">
                  {new Date(product.createdAt).toLocaleDateString("vi-VN")}
                </TableCell>
                <TableCell className="px-4 py-3 relative">
                  <button
                    onClick={() =>
                      setActiveMenu(activeMenu === product.productId ? null : product.productId)
                    }
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ⋮
                  </button>
                  {activeMenu === product.productId && (
                    <div
                      className="dropdown-menu absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow-lg z-10"
                    >
                      <button
                        onClick={() => handleViewMore(product.productId)}
                        className="w-full text-left px-4 py-2 text-sm text-blue-500 hover:bg-gray-100"
                      >
                        View More
                      </button>
                      <button
                        onClick={() => handleDelete(product.productId)}
                        className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-100"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
              <TableRow>
                <TableCell className="text-center py-4">
                  Không có sản phẩm nào
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between p-4 border-t border-gray-100 dark:border-white/[0.05]">
        <button
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={handlePrev}
          disabled={pageIndex === 0}
        >
          Previous
        </button>
        <p className="text-sm text-gray-500">
          Page {pageIndex + 1} of {pageCount}
        </p>
        <button
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={handleNext}
          disabled={pageIndex >= pageCount - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
}