import logo from "../assets/logo.png";

function Logo({ size = 60 }) {
  return (
    <img
      src={logo}
      alt="Nexiva Logo"
      style={{ width: size, height: "auto" }}
    />
  );
}

export default Logo;
