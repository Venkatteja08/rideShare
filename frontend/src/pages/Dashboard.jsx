import { useState } from "react";

function Dashboard() {

    const bookings = [
        {
            id: 1,
            source: "Hyderabad",
            destination: "Vijayawada",
            driver: "Arjun",
            price: 1000,
            status: "Pending"
        },
        {
            id: 2,
            source: "Hyderabad",
            destination: "Warangal",
            driver: "Kiran",
            price: 300,
            status: "Approved"
        }
    ];

    const publishedRides = [
        {
            id: 1,
            source: "Hyderabad",
            destination: "Karimnagar",
            seats: 3,
            price: 350
        }
    ];

    const [requests, setRequests] = useState([
        {
            id: 1,
            passenger: "Rahul",
            seats: 2,
            status: "Pending"
        }
    ]);

    function updateStatus(id, newStatus) {
        setRequests((previousRequests) =>
            previousRequests.map((request) =>
                request.id === id
                    ? { ...request, status: newStatus }
                    : request
            )
        );
    }

    return (
        <div className="dashboard">

            <h2>My Dashboard</h2>
            <p>Manage your rides and booking requests.</p>

            <div className="dashboard-stats">

                <div className="stat-card">
                    <h3>{bookings.length}</h3>
                    <p>My Bookings</p>
                </div>

                <div className="stat-card">
                    <h3>{publishedRides.length}</h3>
                    <p>Published Rides</p>
                </div>

                <div className="stat-card">
                    <h3>
                        {requests.filter(
                            (request) => request.status === "Pending"
                        ).length}
                    </h3>
                    <p>Pending Requests</p>
                </div>

            </div>

            <section className="dashboard-section">

                <h2>My Bookings</h2>

                {bookings.map((booking) => (
                    <div className="dashboard-card" key={booking.id}>

                        <h3>
                            {booking.source} → {booking.destination}
                        </h3>

                        <p>Driver: {booking.driver}</p>
                        <p>Total Amount: ₹{booking.price}</p>

                        <span className={`status ${booking.status.toLowerCase()}`}>
                            {booking.status}
                        </span>

                    </div>
                ))}

            </section>

            <section className="dashboard-section">

                <h2>My Published Rides</h2>

                {publishedRides.map((ride) => (
                    <div className="dashboard-card" key={ride.id}>

                        <h3>
                            {ride.source} → {ride.destination}
                        </h3>

                        <p>Available seats: {ride.seats}</p>
                        <p>Price per seat: ₹{ride.price}</p>

                    </div>
                ))}

            </section>

            <section className="dashboard-section">

                <h2>Booking Requests</h2>

                {requests.map((request) => (
                    <div className="dashboard-card" key={request.id}>

                        <h3>{request.passenger}</h3>

                        <p>Requested seats: {request.seats}</p>

                        <span className={`status ${request.status.toLowerCase()}`}>
                            {request.status}
                        </span>

                        {request.status === "Pending" && (
                            <div className="request-actions">

                                <button
                                    className="approve-btn"
                                    onClick={() =>
                                        updateStatus(request.id, "Approved")
                                    }
                                >
                                    Approve
                                </button>

                                <button
                                    className="reject-btn"
                                    onClick={() =>
                                        updateStatus(request.id, "Rejected")
                                    }
                                >
                                    Reject
                                </button>

                            </div>
                        )}

                    </div>
                ))}

            </section>

        </div>
    );
}

export default Dashboard;