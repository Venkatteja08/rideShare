import { useState } from "react";

import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { isFutureDeparture } from "../utils/dateUtils";

function PublishRide() {

    const navigate = useNavigate();

    const { token } = useContext(AuthContext);

    const [source, setSource] = useState("");
    const [destination, setDestination] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [seats, setSeats] = useState("");
    const [price, setPrice] = useState("");
    const [error, setError] = useState("");

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    async function handlePublish(e) {
        e.preventDefault();

        setError("");

        

        if(!isFutureDeparture(date,time)) {
             setError("Departure date and time must be in the future");
             return;
        }


        if (source.trim().toLowerCase() ===
            destination.trim().toLowerCase()) {

            setError("Source and destination cannot be the same");
            return;
        }

        

        

        const rideData = {
            source: source.trim(),
            destination: destination.trim(),
            date,
            time,
            seats: Number(seats),
            price: Number(price)
        };

        console.log(rideData);

          try {

        const response = await fetch(
            "http://localhost:5000/api/rides",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization" : `Bearer ${token}`
                },

                body: JSON.stringify(rideData)
            }
        );

        if (!response.ok) {
            console.log(response.status)
            throw new Error("Unable to publish ride");
        }

        const data = await response.json();

        console.log(data);

        navigate("/dashboard");

        alert(data.message);


    } catch (err) {
        setError(err.message);
    }
        
    }

    return (
        <div className="publish-page">

            <div className="publish-card">

                <h2>Publish a Ride</h2>

                <p>Share your journey with other travellers</p>

                <form onSubmit={handlePublish}>

                    <div className="publish-fields">

                        <div className="form-group">
                            <label>Source</label>
                            <input
                                type="text"
                                placeholder="Enter starting location"
                                value={source}
                                onChange={(e) => setSource(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Destination</label>
                            <input
                                type="text"
                                placeholder="Enter destination"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Travel Date</label>
                            <input
                                type="date"
                                min={today}
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Departure Time</label>
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Available Seats</label>
                            <input
                                type="number"
                                placeholder="Enter available seats"
                                min="1"
                                max="6"
                                value={seats}
                                onChange={(e) => setSeats(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Price per Seat (₹)</label>
                            <input
                                type="number"
                                placeholder="Enter amount"
                                min="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button type="submit" className="submit-login">
                        Publish Ride
                    </button>

                </form>

            </div>

        </div>
    );
}

export default PublishRide;