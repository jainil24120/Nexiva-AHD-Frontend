import { useNavigate } from "react-router-dom";
import { useState, useRef } from "react";

import Logo from "../components/Logo";
import "../styles/landing.css";

function Landing() {
    const navigate = useNavigate();

    return (
        <div className="landing">

            {/* NAVBAR */}
            <nav className="navbar">
                <div className="nav-left">
                    <Logo size={36}></Logo> 
                    <span className="brand">NEXIVA</span>
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#how">How</a>
                    <a href="#plans">Subscription</a>
                    <a href="#about">About</a>
                    <a href="#contact">Contact</a>
                    <button onClick={() => navigate("/login")}>
                        Login
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <section id="home" className="hero">
                <div className="hero-inner">
                    <h1>
                        Intelligent Digital Infrastructure
                        <span> for Modern Healthcare</span>
                    </h1>

                    <p>
                        Secure, scalable and future-ready healthcare management
                        platform designed for doctors and hospitals.
                    </p>

                    <div className="hero-buttons">
                        <button onClick={() => navigate("/signup")}>
                            Create Account
                        </button>
                        <button onClick={() => navigate("/login")}>
                            Login
                        </button>
                    </div>
                </div>

                <div className="hero-glow"></div>
            </section>

            {/* FEATURES */}
            <section id="features" className="section">
                <h2 className="section-title">Core Platform Features</h2>

                <div className="grid">
                    <Card title="Digital Records" desc="Secure centralized patient data system." />
                    <Card title="Role-Based Dashboard" desc="Doctor & Hospital separate access." />
                    <Card title="Secure Verification" desc="Manual document verification before activation." />
                    <Card title="Scalable Architecture" desc="From clinics to hospital networks." />
                    <Card title="Advanced Security" desc="Strong password validation & OTP recovery." />
                    <Card title="Future Ready" desc="Analytics & AI integration capability." />
                </div>
            </section>

            {/* HOW */}
            <section id="how" className="section how-section">

                <h2 className="section-title">How Nexiva Works</h2>

                <div className="how-grid">

                    <div className="how-card">
                        <div className="how-number">1</div>
                        <h3>Create Account</h3>
                        <p>
                            Doctors and hospitals register securely using unique
                            email and ID credentials with strong password validation.
                        </p>
                    </div>

                    <div className="how-card">
                        <div className="how-number">2</div>
                        <h3>Submit Verification Documents</h3>
                        <p>
                            Upload medical license or hospital registration
                            certificate for backend administrative verification.
                        </p>
                    </div>

                    <div className="how-card">
                        <div className="how-number">3</div>
                        <h3>Admin Review Process</h3>
                        <p>
                            Our backend team reviews documents carefully to ensure
                            authenticity and compliance standards.
                        </p>
                    </div>

                    <div className="how-card">
                        <div className="how-number">4</div>
                        <h3>Secure Account Activation</h3>
                        <p>
                            Once verified, your account gets activated and
                            access is granted within 24 hours.
                        </p>
                    </div>

                    <div className="how-card">
                        <div className="how-number">5</div>
                        <h3>Manage Operations Digitally</h3>
                        <p>
                            Access dashboard, manage patient records, monitor
                            activity and scale operations securely.
                        </p>
                    </div>

                </div>

            </section>


            {/* PLANS */}
            <section id="plans" className="section">
                <h2 className="section-title">Subscription Plans</h2>

                <div className="grid three">
                    <Plan title="Basic" price="₹999/month" desc="For individual doctors." />
                    <Plan title="Pro" price="₹4999/month" desc="For hospitals & clinics." highlight />
                    <Plan title="Enterprise" price="Custom" desc="Multi-branch healthcare networks." />
                </div>
            </section>

            {/* ABOUT */}
            <section id="about" className="section about-section">

                <div className="about-wrapper">

                    <div className="about-left">
                        <h2 className="about-title">About Nexiva</h2>

                        <p className="about-lead">
                            Nexiva is a next-generation healthcare management platform
                            built to transform how hospitals and doctors operate in
                            the digital era.
                        </p>

                        <p>
                            By integrating secure authentication, structured document
                            verification, and role-based dashboards, Nexiva ensures
                            transparency, accountability and operational efficiency.
                        </p>

                        <p>
                            Our infrastructure is designed to scale from small clinics
                            to multi-branch hospital networks while maintaining strict
                            data protection and regulatory compliance.
                        </p>

                        <div className="about-stats">
                            <div>
                                <h3>100%</h3>
                                <span>Secure Authentication</span>
                            </div>
                            <div>
                                <h3>24hr</h3>
                                <span>Verification System</span>
                            </div>
                            <div>
                                <h3>Scalable</h3>
                                <span>Cloud Architecture</span>
                            </div>
                        </div>
                    </div>

                    <div className="about-right">
                        <div className="about-card">
                            <h4>🔐 Secure Infrastructure</h4>
                            <p>End-to-end encryption & strong access control.</p>
                        </div>

                        <div className="about-card">
                            <h4>📈 Scalable System</h4>
                            <p>From independent clinics to hospital chains.</p>
                        </div>

                        <div className="about-card">
                            <h4>🤖 Future Vision</h4>
                            <p>AI-ready architecture for healthcare analytics.</p>
                        </div>
                    </div>

                </div>

            </section>



            {/* CONTACT */}
            <section id="contact" className="section contact-section">

                <div className="contact-wrapper">

                    <div className="contact-info">
                        <h2>Let’s Build the Future of Healthcare</h2>
                        <p>
                            Whether you're a doctor or hospital administrator,
                            Nexiva is ready to power your digital transformation.
                        </p>

                        <div className="contact-details">
                            <p><strong>Email:</strong> support@nexiva.com</p>
                            <p><strong>Phone:</strong> +91 9876543210</p>
                            <p><strong>Location:</strong> India</p>
                        </div>
                    </div>

                    <div className="contact-form-box">
                        <ContactForm />
                    </div>

                </div>

            </section>



            {/* FOOTER */}
            <footer className="footer">
                <div className="footer-grid">
                    <div>
                        <Logo size={32}></Logo>  
                        <p>Transforming healthcare through secure digital systems.</p>
                    </div>

                    <div>
                        <h4>Platform</h4>
                        <p>Authentication</p>
                        <p>Verification</p>
                        <p>Secure</p>
                    </div>

                    <div>
                        <h4>Company</h4>
                        <p><a href="#about">About</a></p>
                        <p><a href="#features">Features</a></p>
                        <p><a href="#plans">Subscription</a></p>
                    </div>


                    <div>
                        <h4>Contact</h4>
                        <p>support@nexiva.com</p>
                        <p>+91 9876543210</p>
                        <p>India</p>
                    </div>
                </div>

                <div className="footer-bottom">
                    © 2026 Nexiva. All rights reserved.
                </div>
            </footer>

        </div>
    );
}

/* COMPONENTS */

function Card({ title, desc }) {
    return (
        <div className="card">
            <h3>{title}</h3>
            <p>{desc}</p>
        </div>
    );
}

function Step({ number, title, desc }) {
    return (
        <div className="card center">
            <div className="step">{number}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
        </div>
    );
}

function Plan({ title, price, desc, highlight }) {
    return (
        <div className={`card ${highlight ? "highlight" : ""}`}>
            <h3>{title}</h3>
            <div className="price">{price}</div>
            <p>{desc}</p>
            <ul className="plan-features">
                <li>Secure Dashboard</li>
                <li>Data Encryption</li>
                <li>OTP Recovery</li>
                <li>Admin Verification</li>
            </ul>
            <button className="plan-btn">Choose Plan</button>
        </div>
    );
}


function ContactForm() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        message: ""
    });

    const [success, setSuccess] = useState(false);

    const nameRef = useRef();
    const emailRef = useRef();
    const messageRef = useRef();

    const handleEnter = (e, nextRef = null, isLast = false) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();

            if (isLast) {
                handleSubmit(e);
            } else if (nextRef) {
                nextRef.current.focus();
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.name || !form.email || !form.message) {
            alert("Please fill all fields.");
            return;
        }

        // Fake submission (no backend)
        console.log("Form submitted:", form);

        // Reset form
        setForm({
            name: "",
            email: "",
            message: ""
        });

        // Show success message
        setSuccess(true);

        // Hide after 4 seconds
        setTimeout(() => {
            setSuccess(false);
        }, 4000);
    };

    return (
        <form className="contact-form" onSubmit={handleSubmit}>

            <input
                ref={nameRef}
                placeholder="Your Name"
                value={form.name}
                onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                }
                onKeyDown={(e) => handleEnter(e, emailRef)}
            />

            <input
                ref={emailRef}
                placeholder="Your Email"
                value={form.email}
                onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                }
                onKeyDown={(e) => handleEnter(e, messageRef)}
            />

            <textarea
                ref={messageRef}
                rows="4"
                placeholder="Your Message"
                value={form.message}
                onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                }
                onKeyDown={(e) => handleEnter(e, null, true)}
            />

            <button type="submit">Send Message</button>

            {success && (
                <div className="contact-success">
                    ✅ Your response has been submitted successfully.
                </div>
            )}

        </form>
    );
}


export default Landing;
