import { useState } from "react";
import { FaBars, FaShoppingCart, FaQrcode } from "react-icons/fa";
import {
  Button,
  Nav,
  Navbar,
  NavbarBrand,
  NavItem,
  Modal,
  ModalBody,
} from "reactstrap";
import QRImage from "../../assets/img/QR.png";

interface HeaderProps {
  onSidebarToggle?: () => void; // prop callback
}

const HeaderUser: React.FC<HeaderProps> = ({ onSidebarToggle }) => {
  const [qrOpen, setQrOpen] = useState<boolean>(false);

  const toggleQr = () => setQrOpen(!qrOpen);

  const handleSidebarToggle = () => {
    if (onSidebarToggle) onSidebarToggle();
  };

  return (
    <>
      <Navbar
        color="dark"
        dark
        expand="md"
        className="mb-3 px-3"
        style={{ minHeight: 60 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
          }}
        >
          {/* Sidebar toggle button for mobile */}
          <Button
            color="link"
            style={{
              color: "#fff",
              fontSize: 22,
              marginRight: 12,
              display: "none",
            }}
            className="sidebar-toggle-btn"
            onClick={handleSidebarToggle}
          >
            <FaBars />
          </Button>

          {/* Logo */}
          <NavbarBrand
            href="/"
            style={{ fontSize: 20, fontWeight: 700, whiteSpace: "nowrap", color: "#fff" }}
          >
            AM Tea - Juice
          </NavbarBrand>

          <div style={{ flex: 1 }} />

          {/* Navigation */}
          <Nav
            navbar
            className="header-nav d-flex flex-row align-items-center"
            style={{ gap: 12 }}
          >
            <NavItem>
              <a
                href="/orders"
                className="nav-link"
                style={{ position: "relative", color: "#fff" }}
              >
                <FaShoppingCart size={22} />
              </a>
            </NavItem>

            {/* QR Button */}
            <NavItem>
              <Button
                color="link"
                onClick={toggleQr}
                style={{ color: "#fff", fontSize: 22 }}
              >
                <FaQrcode />
              </Button>
            </NavItem>
          </Nav>
        </div>

        {/* Responsive CSS */}
        <style>
          {`
            @media (max-width: 700px) {
              .sidebar-toggle-btn {
                display: inline-block !important;
              }
              .header-nav .nav-text {
                display: none;
              }
              .navbar-brand {
                font-size: 18px !important;
              }
            }
          `}
        </style>
      </Navbar>

      {/* QR Modal */}
      <Modal isOpen={qrOpen} toggle={toggleQr} centered>
        <ModalBody style={{ textAlign: "center" }}>
          <img
            src={QRImage}
            alt="QR Code"
            style={{ maxWidth: "100%", height: "auto" }}
          />
        </ModalBody>
      </Modal>
    </>
  );
};

export default HeaderUser;
