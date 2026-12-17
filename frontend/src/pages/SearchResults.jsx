import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import RideResultCard from "../components/RideResultCard";

function SearchResults() {

    const location = useLocation();
    const searchData = location.state;

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        async function fetchRides() {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/rides"
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch rides");
                }

                const data = await response.json();

                setRides(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchRides();

    }, []);

    if (!searchData) {
        return <h2>Please search for a ride first.</h2>;
    }

    if (loading) {
        return <h2>Loading rides...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    const filteredRides = rides.filter((ride) =>
        ride.source.toLowerCase() ===
            searchData.source.trim().toLowerCase() &&
        ride.destination.toLowerCase() ===
            searchData.destination.trim().toLowerCase() &&
        ride.date === searchData.date &&
        ride.seats >= searchData.seats
    );

    return (
        <div className="search-results">

            <h2>Available Rides</h2>

            <p>
                {searchData.source} → {searchData.destination}
            </p>

            <p>{filteredRides.length} matching rides found</p>

            <div className="ride-results-container">

                {filteredRides.length === 0 ? (
                    <p>No matching rides found.</p>
                ) : (
                    filteredRides.map((ride) => (
                        <RideResultCard
                            key={ride._id}
                            ride={ride}
                            requestedSeats={searchData.seats}
                        />
                    ))
                )}

            </div>

        </div>
    );
}

export default SearchResults;