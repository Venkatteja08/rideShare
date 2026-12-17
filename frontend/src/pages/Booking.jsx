import { useLocation } from "react-router-dom";
import { useState, useContext} from "react";
import { AuthContext } from "../context/AuthContext";
import { isFutureDeparture } from "../utils/dateUtils";

function Booking() {

    const location = useLocation();
    const bookingData = location.state;

    const { token } = useContext(AuthContext);

    const [confirmed, setConfirmed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!bookingData) {
        return <h2>Please select a ride first.</h2>;
    }

    const ride = bookingData.ride;
    const requestedSeats = bookingData.requestedSeats;

    const totalPrice = ride.price * requestedSeats;

    

    async function handleConfirm() {


        if(isFutureDeparture(ride.date,ride.time)) {
            setError("Ride has already departed");
            return;
        }

        setLoading(true);
        setError("");
        
        const requestedData = {
            rideId : ride._id,
            requestedSeats: Number(requestedSeats)
        };

       

        try {
            const response = await fetch("http://localhost:5000/api/bookings", {
                method : "POST",
                
                headers : {
                    "Content-Type" : "application/json",
                    Authorization : `Bearer ${token}`
                },

                body : JSON.stringify(requestedData)
            });

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message);
            }

            setConfirmed(true);
        }catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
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

               

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <button
                    className="submit-login"
                    onClick={handleConfirm}
                    disabled={loading || confirmed}
                >
                    {loading
                        ? "Submitting..."
                        : confirmed
                            ? "Request Submitted"
                            : "Confirm Ride Request"}
                </button>

                {confirmed && (
                    <p className="booking-success">
                        Ride request submitted successfully!
                        Waiting for publisher approval.
                    </p>
                )}

            </div>

        </div>
    );
}

export default Booking;