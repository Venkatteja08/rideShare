import carpoolImage from "../assets/carpool.png";

import { Link } from "react-router-dom";

function Hero() {
    return (
        <section className="hero">

            <div className="hero-content">

                <p className="hero-tag">
                    SMARTER WAY TO TRAVEL
                </p>

                <h1>
                    Share the ride.
                    <br />
                    <span>Share the journey.</span>
                </h1>

                <p className="hero-description">
                    Connect with people travelling in the
                    same direction. Save money, reduce
                    traffic and travel together.
                </p>

                <div className="hero-buttons">
                    {/* <button className="find-btn">
                        Find a Ride
                    </button> */}
                    
                    <Link to="/find-rides" className="find-btn">
                        Find a Ride
                    </Link>

                    <Link to="/publish" className="publish-btn">
                        Publish a Ride
                    </Link>



                    {/* <button className="publish-btn">
                        Publish a Ride
                    </button> */}
                </div>

            </div>

            <div className="hero-image">
                <img
                    src={carpoolImage}
                    alt="People sharing a car ride"
                />
            </div>

        </section>
    );
}

export default Hero;