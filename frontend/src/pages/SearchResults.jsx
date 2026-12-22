import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import RideResultCard from "../components/RideResultCard";
import { API_URL } from "../config/api";

function SearchResults() {

    const location = useLocation();
    const searchData = location.state;

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        if(!searchData) {
            return;
        }

        async function fetchRides() {

            setLoading(true);
            setError("");
            try {

                const queryParams = new URLSearchParams({
                    source : searchData.source,
                    destination : searchData.destination,
                    date : searchData.date,
                    seats : searchData.seats
                });


               


                const response = await fetch(
                    `${API_URL}/api/rides/search?${queryParams.toString()}`
                );
                

                const data = await response.json();

               

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch rides");
                }

                

                setRides(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchRides();

    }, [searchData]);

    if (!searchData) {
        return <h2>Please search for a ride first.</h2>;
    }

    if (loading) {
        return <h2>Loading rides...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    

    return (
        <div className="search-results">

            <h2>Available Rides</h2>

            <p>
                {searchData.source} → {searchData.destination}
            </p>

            <p>{rides.length} matching rides found</p>

            <div className="ride-results-container">

                {rides.length === 0 ? (
                    <p>No matching rides found.</p>
                ) : (
                    rides.map((ride) => (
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