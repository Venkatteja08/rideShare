import { useState } from "react";
import { useNavigate,useLocation } from "react-router-dom";

function RideSearch() {

    // const [source, setSource] = useState("");
    // const [destination, setDestination] = useState("");

    const location = useLocation();

    const [source, setSource] = useState(
        location.state?.source || ""
    );

    const [destination, setDestination] = useState(
        location.state?.destination || ""
    );


    const [date, setDate] = useState("");
    const [seats, setSeats] = useState(1);

    const navigate = useNavigate();

    const today = new Date().toLocaleDateString("en-CA",
        {
            timeZone: "Asia/Kolkata"
        }
    );

    function handleSearch(event) {
        event.preventDefault();

        navigate("/search-results", {
        state: {
            source,
            destination,
            date,
            seats: Number(seats)
        }
    });
    }

    return (
        <section className="ride-search" id="find-rides">

            <h2>Find your next ride</h2>

            <p>Your destination. Your journey. Shared together.</p>

            <form className="search-form" onSubmit={handleSearch}>

                <div className="search-field">
                    <label htmlFor="source">From</label>

                    <input
                        id="source"
                        type="text"
                        placeholder="Leaving from"
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        required
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="destination">To</label>

                    <input
                        id="destination"
                        type="text"
                        placeholder="Going to"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        required
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="date">Travel Date</label>

                    <input
                        id="date"
                        type="date"
                        min={today}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="seats">Passengers</label>

                    <select
                        id="seats"
                        value={seats}
                        onChange={(e) => setSeats(Number(e.target.value))}
                    >
                        <option value={1}>1 Passenger</option>
                        <option value={2}>2 Passengers</option>
                        <option value={3}>3 Passengers</option>
                        <option value={4}>4 Passengers</option>
                    </select>
                </div>

                <button type="submit" className="search-btn">
                    Search Rides
                </button>

            </form>

        </section>
    );
}

export default RideSearch;