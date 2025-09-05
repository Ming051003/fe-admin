import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";

export default function BasicTables() {
  return (
    <>
      <PageMeta
        title="React.js Basic Tables Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js Basic Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Basic Tables" />
      <div className="space-y-6">
        <ComponentCard title="Products List">
          <div >
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 flex justify-between items-center flex-wrap gap-4 mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-700">Products List</h2>
                <p className="text-sm text-gray-500">Track your store's progress to boost your sales.</p>
              </div>
              <div className="flex gap-2">
                <button className="bg-transparent border border-blue-500 text-blue-500 px-3 py-1 text-sm rounded hover:bg-blue-500 hover:text-white transition">
                  <span className="mr-1">↓</span> Export
                </button>
                <button className="bg-blue-500 text-white px-3 py-1 text-sm rounded hover:bg-blue-600 transition">
                  <span className="mr-1">+</span> Add Product
                </button>
              </div>
            </div>

            {/* Search and Filter Section */}
            <div className="bg-white border-b border-gray-200  flex justify-between items-center flex-wrap gap-4 mb-4">
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
              </div>
              <button className="bg-transparent border border-gray-300 px-3 py-1 text-sm rounded hover:bg-gray-100 transition">
                <span className="mr-1">≠</span> Filter
              </button>
            </div>

            {/* Table */}
            <BasicTableOne />
          </div>
        </ComponentCard>
      </div>
    </>
  );
}