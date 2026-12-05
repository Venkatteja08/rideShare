import { useNavigate } from "react-router-dom";


function RideResultCard({ ride, requestedSeats}) {

    const navigate = useNavigate();

    function handleRequest() {
        navigate("/booking", {
            state: {
                ride,
                requestedSeats
            }
        });

    }
    return (
        <div className="ride-result-card">

            <div className="ride-result-top">
                <div>
                    <h3>
                        {ride.source} → {ride.destination}
                    </h3>

                    <p>Departure: {ride.time}</p>
                    <p>Date: {ride.date}</p>
                </div>

                <div className="ride-price">
                    <h3>₹{ride.price}</h3>
                    <p>per seat</p>
                </div>
            </div>

            <div className="ride-result-bottom">
                <div>
                    <h4>{ride.driver}</h4>
                    <p>{ride.seats} seats available</p>
                </div>

                

            <button className="request-ride-btn"
                    onClick={handleRequest}>
            Request Ride
            </button>

            </div>

        </div>
    );
}

export default RideResultCard;