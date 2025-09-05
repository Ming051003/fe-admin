import { useEffect, useState } from "react";
import { FaChair } from "react-icons/fa";

// Định nghĩa kiểu dữ liệu Table
interface Table {
  tableId: string;
  tableName: string;
  capacity: number;
  isAvailable?: boolean;
}

function TablePage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [page, setPage] = useState<number>(1);

  const TABLES_PER_PAGE = 10;

  // Lấy URL từ biến môi trường
  // const API_BASE =
  //   import.meta.env.VITE_BASE_API || (window as any).REACT_APP_BASE_API;

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await fetch(`https://localhost:7057/api/v1/table/GetAllTables`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);

        const data = await res.json();
        console.log("Tables API result:", data);
        setTables(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Lỗi khi gọi API bàn:", err);
        alert("Không thể tải danh sách bàn!");
      }
    };

    fetchTables();
  }, []);

  const handleSelectTable = (table: Table) => {
    if (!table?.tableId) {
      alert("Không tìm thấy ID bàn!");
      return;
    }
    localStorage.setItem("currentTable", table.tableId);
    // Điều hướng mà không dùng react-router
    window.location.href = "/products";
  };

  // Pagination logic
  const totalPages = Math.ceil(tables.length / TABLES_PER_PAGE);
  const pagedTables = tables.slice(
    (page - 1) * TABLES_PER_PAGE,
    page * TABLES_PER_PAGE
  );

  return (
    <div className="tablepage-container">
      {/* Inline CSS */}
      <style>
        {`
          .tablepage-container {
            width: 100%;
            max-width: 1100px;
            margin: 0 auto;
            padding: 20px 12px;
            box-sizing: border-box;
            overflow-x: hidden;
          }
          .table-title-responsive {
            font-size: 24px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
            letter-spacing: 0.5px;
          }
          .table-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
            width: 100%;
            justify-items: center;
          }
          .table-card-responsive {
            width: 100%;
            max-width: 12rem;
            background: #fff;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
            padding: 20px 8px 16px 8px;
            cursor: pointer;
            transition: transform 0.18s, box-shadow 0.18s;
          }
          .table-card-responsive:hover {
            transform: translateY(-4px);
            box-shadow: 0 6px 16px rgba(0,0,0,0.15);
          }
          .table-card-responsive .fa-chair {
            margin-bottom: 8px;
          }
          .table-card-responsive .table-status {
            font-size: 0.9rem;
            font-weight: 600;
            margin-top: 6px;
            display: inline-block;
          }
          @media (min-width: 769px) {
            .table-grid {
              grid-template-columns: repeat(4, minmax(12rem, 1fr));
            }
            .table-card-responsive {
              width: 12rem;
            }
          }
          @media (max-width: 768px) {
            .table-grid {
              grid-template-columns: repeat(2, 1fr);
              gap: 8px;
            }
            .table-card-responsive {
              width: 100%;
              max-width: 12rem;
              padding: 16px 6px 12px 6px;
            }
          }
        `}
      </style>

      <h2 className="table-title-responsive mt-6">
        <span role="img" aria-label="dining">🍽️</span> Danh sách bàn
      </h2>

      <div className="table-grid">
        {pagedTables.map((table) => {
          const isAvailable = table.isAvailable ?? true;
          const bgColor = isAvailable ? "#e8f9f1" : "#ffe0e0";
          const statusText = isAvailable ? "Trống" : "Đang phục vụ";
          const statusColor = isAvailable ? "green" : "red";

          return (
            <div
              key={table.tableId}
              className="table-card-responsive"
              style={{ background: bgColor }}
              onClick={() => handleSelectTable(table)}
            >
              <FaChair size={40} color="#333" className="mb-2" />
              <h5 style={{ fontWeight: 700, margin: "10px 0 6px 0" }}>
                {table.tableName}
              </h5>
              <p style={{ color: "#666", margin: 0 }}>{table.capacity} chỗ</p>
              <span
                className="table-status"
                style={{
                  color: statusColor,
                  background: isAvailable ? "#e0fbe6" : "#ffeaea",
                  borderRadius: 8,
                  padding: "2px 10px",
                  marginTop: 8,
                  display: "inline-block",
                }}
              >
                {statusText}
              </span>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            margin: "22px 0 0 0",
            gap: 10,
          }}
        >
          <button
            className="btn btn-outline-secondary"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            style={{ minWidth: 40, fontWeight: 600 }}
          >
            &lt;
          </button>
          <span style={{ fontWeight: 600, fontSize: 16 }}>
            Trang {page}/{totalPages}
          </span>
          <button
            className="btn btn-outline-secondary"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            style={{ minWidth: 40, fontWeight: 600 }}
          >
            &gt;
          </button>
        </div>
      )}
    </div>
  );
}

export default TablePage;
