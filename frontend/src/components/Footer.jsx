function Footer() {
    return (
        <footer className="footer">

            <div className="footer-container">

                <div className="footer-about">
                    <h2>RideShare</h2>
                    <p>
                        Making travel affordable, convenient
                        and sustainable through shared journeys.
                    </p>
                </div>

                <div className="footer-links">
                    <h3>Quick Links</h3>

                    <a href="#">Home</a>
                    <a href="#find-rides">Find a Ride</a>
                    <a href="#">Publish a Ride</a>
                    <a href="#how-it-works">How It Works</a>
                </div>

                <div className="footer-links">
                    <h3>Support</h3>

                    <a href="#">About Us</a>
                    <a href="#">Contact Us</a>
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms & Conditions</a>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} RideShare.
                    All rights reserved.
                </p>
            </div>

        </footer>
    );
}

export default Footer;