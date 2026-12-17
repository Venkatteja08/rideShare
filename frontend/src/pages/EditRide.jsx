import { useState, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function EditRide() {

    const location = useLocation();
    const navigate = useNavigate();

    const { token } = useContext(AuthContext);

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    const ride = location.state?.ride;

    const [source, setSource] = useState(ride?.source || "");
    const [destination, setDestination] = useState(ride?.destination || "");
    const [date, setDate] = useState(ride?.date || "");
    const [time, setTime] = useState(ride?.time || "");
    const [seats, setSeats] = useState(ride?.seats ?? "");
    const [price, setPrice] = useState(ride?.price ?? "");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

   
    if (!ride) {
        return <h2>Please select a ride to edit.</h2>;
    }

    async function handleEdit(e) {

        const departureTime = new Date(
            `${date}T${time}:00+05:30`
        );

        if (
            Number.isNaN(departureTime.getTime()) ||
            departureTime <= new Date()
        ) {
            setError("Departure date and time must be in the future");
            return;
        }

        e.preventDefault();

        if (!source.trim() || !destination.trim()) {
            setError("Source and destination are required");
            return;
        }

        if (
            source.trim().toLowerCase() ===
            destination.trim().toLowerCase()
        ) {
            setError("Source and destination cannot be the same");
            return;
        }

        setError("");
        setLoading(true);

        const updatedRide = {
            source: source.trim(),
            destination: destination.trim(),
            date,
            time,
            seats: Number(seats),
            price: Number(price)
        };



        try {

            const response = await fetch(
                `http://localhost:5000/api/rides/${ride._id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(updatedRide)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert(data.message);

            navigate("/dashboard");

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="publish-page">

            <div className="publish-card">

                <h2>Edit Ride</h2>
                <p>Update your ride details</p>

                <form onSubmit={handleEdit}>

                    <div className="publish-fields">

                        <div className="form-group">
                            <label>Source</label>
                            <input
                                type="text"
                                value={source}
                                onChange={(e) => setSource(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Destination</label>
                            <input
                                type="text"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Date</label>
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
                                min="1"
                                max="6"
                                value={seats}
                                onChange={(e) => setSeats(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Price per Seat</label>
                            <input
                                type="number"
                                min="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="submit-login"
                        disabled={loading}
                    >
                        {loading ? "Updating..." : "Update Ride"}
                    </button>

                </form>

            </div>

        </div>
    );
}

export default EditRide;