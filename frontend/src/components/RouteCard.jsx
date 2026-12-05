function RouteCard({ source, destination, price }) {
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

                <button className="view-rides-btn">
                    View Rides
                </button>

            </div>

        </div>
    );
}

export default RouteCard;