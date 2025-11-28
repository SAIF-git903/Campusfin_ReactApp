import React from "react";
import { useParams } from "react-router-dom";

function Footer() {
  const { country } = useParams();

  const ulStyle = { listStyle: "none", padding: 0, margin: 0 };
  const liStyle = { marginBottom: "8px", display: "flex", alignItems: "center" };
  const iconStyle = { marginRight: "6px", fontSize: "14px" };

  return (
     <footer id="footer" style={{ marginTop: "60px" }}> {/* ✅ Added margin top */}

      <div className="footer-top">
        <div className="container">
          <div className="row">

            {/* Contact Info */}
            <div className="col-lg-3 col-md-6 footer-contact">
              <h3>
                CampusFin<span>.</span>
              </h3>
              <p>
                409 GB, Jallah More, 37310 <br />
                <strong>Phone:</strong> +92 336 4458 101 <br />
                <strong>Email:</strong> sales@campusfin.com <br />
              </p>
            </div>

            {/* Useful Links */}
            <div className="col-lg-3 col-md-6 footer-links">
              <h4>Useful Links</h4>
              <ul style={ulStyle}>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Home
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/about-us/#about"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    About us
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/about-us/#services"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Services
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/about-us/#portfolio"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Portfolio
                  </a>
                </li>
              </ul>
            </div>

            {/* Explore Section */}
            <div id="Services" className="col-lg-3 col-md-6 footer-links">
              <h4>Explore</h4>
              <ul style={ulStyle}>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Learn & Trade
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/pakistan"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Pakistan MCQs
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/india"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    India MCQs
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/pakistan/papers"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Pak Past Papers
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/india/papers"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    India Past Papers
                  </a>
                </li>
              </ul>
            </div>

            {/* Policies & Social */}
            <div className="col-lg-3 col-md-6 footer-links">
              <h4>Policies & Social</h4>
              <ul style={ulStyle}>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/pakistan/terms-conditions"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Terms & Conditions
                  </a>
                </li>
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/pakistan/privacy-policy"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Privacy Policy
                  </a>
                </li>
                 <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/mcq/pakistan/desclaimer-page"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Desclaimer
                  </a>
                </li>
                
                <li style={liStyle}>
                  <i className="bx bx-chevron-right" style={iconStyle}></i>
                  <a
                    href="https://campusfin.com/about-us/index.html#contact"
                    style={{ color: "black", textDecoration: "none" }}
                  >
                    Contact Us
                  </a>
                </li>
              </ul>

              {/* ✅ Social Links */}
              <div
                className="social-links mt-3"
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "15px",
                }}
              >
                {[
                  { href: "https://twitter.com/campus_fin", icon: "bxl-twitter" },
                  { href: "https://www.facebook.com/campusfiin", icon: "bxl-facebook" },
                  { href: "https://www.instagram.com/campusfin/", icon: "bxl-instagram" },
                  { href: "#", icon: "bxl-skype" },
                  { href: "https://www.linkedin.com/company/campusfin/", icon: "bxl-linkedin" },
                ].map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      width: "40px",
                      height: "40px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "50%",
                      background: "black",
                      color: "white",
                      fontSize: "20px",
                      transition: "all 0.3s ease",
                      textDecoration: "none",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = "white";
                      e.currentTarget.style.color = "black";
                      e.currentTarget.style.transform = "scale(1.1)";
                      e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = "black";
                      e.currentTarget.style.color = "white";
                      e.currentTarget.style.transform = "scale(1)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <i className={`bx ${social.icon}`}></i>
                  </a>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="container py-4">
        <div className="copyright">
          &copy; 2018-2025{" "}
          <strong>
            <span>CampusFin.com, Inc. or its affiliates</span>
          </strong>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
