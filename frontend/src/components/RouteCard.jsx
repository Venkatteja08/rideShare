import { useNavigate } from "react-router-dom";





function RouteCard({ source, destination, price }) {

    const navigate = useNavigate();

    function handleRouteClick() {
        navigate("/find-rides", {
            state: {
                source,
                destination
            }
        });
    }


    return (
        <div className="route-card">

            <div className="route-icon">
                🚗
            </div>

            <h3>
                {source} → {destination}
            </h3>

            <div className="route-bottom">

                <div className="route-price">
                    <p>Starting from</p>
                    <h2>₹{price} <span>/ seat</span></h2>
                </div>


                <button
                    className="route-search-btn"
                    onClick={handleRouteClick}
                >
                    Find Rides
                </button>

            </div>

        </div>
    );
}

export default RouteCard;