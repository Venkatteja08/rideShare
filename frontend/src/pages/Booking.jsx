import { useLocation } from "react-router-dom";
import { useState } from "react";

function Booking() {

    const location = useLocation();
    const bookingData = location.state;

    const [confirmed, setConfirmed] = useState(false);

    if (!bookingData) {
        return <h2>Please select a ride first.</h2>;
    }

    const ride = bookingData.ride;
    const requestedSeats = bookingData.requestedSeats;

    const totalPrice = ride.price * requestedSeats;

    function handleConfirm() {
        setConfirmed(true);
    }

    return (
        <div className="booking-page">

            <div className="booking-card">

                <h2>Request a Ride</h2>

                <h3>
                    {ride.source} → {ride.destination}
                </h3>

                <p>Driver: {ride.driver}</p>
                <p>Date: {ride.date}</p>
                <p>Departure: {ride.time}</p>
                <p>Available seats: {ride.seats}</p>

                <hr />

                <p>Price per seat: ₹{ride.price}</p>
                <p>Requested seats: {requestedSeats}</p>

                <h3>Total Amount: ₹{totalPrice}</h3>

                <button
                    className="submit-login"
                    onClick={handleConfirm}
                    disabled={confirmed}
                >
                    {confirmed
                        ? "Request Confirmed"
                        : "Confirm Ride Request"}
                </button>

                {confirmed && (
                    <p className="booking-success">
                        Demo ride request submitted!
                    </p>
                )}

            </div>

        </div>
    );
}

export default Booking;