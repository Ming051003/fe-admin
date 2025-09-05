import { Outlet } from "react-router";
import UserHeader from "./UserHeader";

const UserLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <UserHeader />

      {/* Main content */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl mt-8 mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
