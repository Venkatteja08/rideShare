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
   
    const [ride, setRide] = useState(bookingData?.ride);
    const [refreshing, setRefreshing] = useState(false);
    const [rideChanged, setRideChanged] = useState(false);
    const [requestedSeats, setRequestedSeats] = useState(bookingData?.requestedSeats);
    const [allowSeatEdit, setAllowSeatEdit] = useState(false);

    if (!bookingData || !ride) {
        return <h2>Please select a ride first.</h2>;
    }

    // const requestedSeats = bookingData.requestedSeats;
   

    const totalPrice = ride.price * requestedSeats;
    
    const invalidSeats =
    !Number.isInteger(Number(requestedSeats)) ||
    Number(requestedSeats) < 1;

    const insufficientSeats = Number(requestedSeats) > ride.seats;

    

    async function handleConfirm() {

        if (invalidSeats) {
            setError("Please enter a valid number of seats");
            return;
        }

        if (insufficientSeats) {
            setError("Not enough seats available");
            return;
        }


        if(!isFutureDeparture(ride.date,ride.time)) {
            setError("Ride has already departed");
            return;
        }

        setLoading(true);
        setError("");
        
        const requestedData = {
            rideId : ride._id,
            requestedSeats: Number(requestedSeats),
            rideVersion: ride.rideVersion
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

            if (!response.ok) {
                if (
                    response.status === 409 &&
                    data.message === "Ride details have changed. Please search again."
                ) {
                    setRideChanged(true);
                }

                throw new Error(data.message);
            }

            setConfirmed(true);
        }catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }



    async function refreshRide() {
        setRefreshing(true);
        setError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/rides/${ride._id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setRide(data);
            setRideChanged(false);

            setAllowSeatEdit(Number(requestedSeats) > data.seats);

        } catch (err) {
            setError(err.message);
        } finally {
            setRefreshing(false);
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
                {allowSeatEdit ? (
                    <div className="form-group">
                        <label>Change Requested Seats</label>

                        <input
                            type="number"
                            min="1"
                            max={ride.seats}
                            value={requestedSeats}
                            onChange={(e) => setRequestedSeats(e.target.value)}
                            disabled={
                                loading ||
                                confirmed ||
                                refreshing ||
                                rideChanged ||
                                ride.seats === 0
                            }
                        />
                    </div>
                ) : (
                    <p>Requested Seats: {requestedSeats}</p>
                )}

                <hr />

                <p>Price per seat: ₹{ride.price}</p>
                <p>Requested seats: {requestedSeats}</p>

                <h3>Total Amount: ₹{totalPrice}</h3>

               

                {error && (
                    <p className="error-message">{error}</p>
                )}


                 {rideChanged && (
                        <button
                            className="refresh-btn"
                            onClick={refreshRide}
                            disabled={refreshing || loading}
                        >
                            {refreshing ? "Refreshing..." : "Refresh Ride Details"}
                        </button>
                    )}


                    {insufficientSeats && (
                        <p className="error-message">
                            Only {ride.seats} seats are available.
                            You requested {requestedSeats} seats.
                        </p>
                    )}


                <button
                    className="submit-login"
                    onClick={handleConfirm}
                    disabled={loading || confirmed  || refreshing || rideChanged || insufficientSeats || invalidSeats}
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