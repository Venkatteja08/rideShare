import { useState, useEffect,useContext } from "react";
import { AuthContext} from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import { isFutureDeparture, canStartRide } from "../utils/dateUtils";

function Dashboard() {

    const navigate = useNavigate();

    function handleEdit(ride) {
        navigate("/edit-ride", {
            state : {ride}
        })
    }

    const [refresh,setRefresh] = useState(0); //updateStatus

    const[processingId,setProcessingId] = useState(null);//cancelbooking

    const { token } = useContext(AuthContext);

    const [bookings,setBookings] = useState([]);
    const [bookingLoading,setBookingLoading] = useState(true);
    const [bookingError,setBookingError] = useState("");

    useEffect(() => {

        async function fetchMyBookings() {

            try {
                const response = await fetch("http://localhost:5000/api/bookings/my-bookings", {

                    method : "GET",
                    headers : {
                        Authorization : `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if(!response.ok) {
                    throw new Error(data.message);
                }

                setBookings(data);
            }catch(err) {
                console.error("My Bookings Error:", err);
                setBookingError(err.message);
            }finally {
                setBookingLoading(false);
            }
        }

        fetchMyBookings();

    },[token,refresh]);





    // -----------------------------------------------------------------------
    const [publishedRides,setPublishedRides] = useState([]);
    const [loading,setLoading] = useState(true)
    const [error,setError] = useState("");



    useEffect(() => {

        async function fetchMyRides() {
            try {
                const response = await fetch("http://localhost:5000/api/rides/my-rides",

                    {
                        method: "GET",

                        headers: {
                            Authorization : `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json();

                if(!response.ok) {
                    throw new Error(data.message);
                }

                setPublishedRides(data);
            }
            catch(err) {
                setError(err.message);
            }finally {
                setLoading(false);
            }
        }
        fetchMyRides();

    },[token,refresh])
    // -------------------------------------------------------------------------

    const [requests, setRequests] = useState([]);
    const [requestLoading, setRequestLoading] = useState(true);
    const [requestError, setrequestError] = useState("");

    useEffect(() => {


        async function fetchIncomingRequests() {

            try {

                const response = await fetch("http://localhost:5000/api/bookings/incoming", {
                    method : "GET",

                    headers : {
                        Authorization :`Bearer ${token}`
                    }
                });

                const data = await response.json();

                console.log(data);

                if(!response.ok) {
                    throw new Error(data.message);
                }
                setRequests(data);
            }catch(err) {
                setBookingError(err.message);
            }finally {
                setRequestLoading(false);
            }
        }

        fetchIncomingRequests();
    },[token,refresh])


    async function updateStatus(bookingId,status) {

        try {

            const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/status`,{
                method : "PATCH",
                headers : {
                    "Content-Type" : "application/json",
                    Authorization :`Bearer ${token}`
                },
                body : JSON.stringify({status})
            });

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message);
            }

            setRefresh(prev => prev + 1);

            alert(data.message);
        }
        catch(err) {
            alert(err.message);
        }
    }


    async function cancelBooking(bookingId) {

        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking"
        );

        if(!confirmed) {
            return;
        }

        setProcessingId(bookingId);

        try {

            const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {

                method : "PATCH",
                headers : {
                    Authorization : `Bearer ${token}`
                }
            });

            const data = await response.json();

            if(!data) {
                throw new Error(data.message);
            }

            setRefresh(prev => prev + 1);

            alert(data.message);
        }catch(err) {
            alert(err.message);
        }finally {
            setProcessingId(null);
        }

    }

    async function cancelRide(rideId){

        const confirmed  = window.confirm(
            "Are you sure you want to cancel this ride? All associated active bookings will also be cancelled."
        )

        if(!confirmed) return;

        setProcessingId(rideId);

        try {
            const response = await fetch(`http://localhost:5000/api/rides/${rideId}/cancel`,{
                method : "PATCH",
                headers : {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json();


            if (!response.ok) {
                throw new Error(data.message);
            }

            setRefresh(prev => prev + 1);

            alert(data.message);

        }catch (err) {
            alert(err.message);

        } finally {
            setProcessingId(null);
        }
    }

    function hasActiveBookings(rideId) {
        return requests.some(
            (request) =>
                request.rideId?._id === rideId &&
                ["Pending","Approved"].includes(request.status) 
        )
    }



    async function startRide(ride) {
        const message = isFutureDeparture(ride.date, ride.time)
            ? "Have all approved passengers arrived and agreed to depart early?"
            : "Are you sure you want to start this ride?";

        if (!window.confirm(message)) {
            return;
        }

        setProcessingId(ride._id);

        try {
            const response = await fetch(
                `http://localhost:5000/api/rides/${ride._id}/start`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setRefresh(prev => prev + 1);
            alert(data.message);

        } catch (err) {
            alert(err.message);
        } finally {
            setProcessingId(null);
        }
    }



    async function completeRide(rideId) {

        if (!window.confirm("Have you reached the destination?")) {
            return;
        }

        setProcessingId(rideId);

        try {
            const response = await fetch(
                `http://localhost:5000/api/rides/${rideId}/complete`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setRefresh(prev => prev + 1);
            alert(data.message);

        } catch (err) {
            alert(err.message);
        } finally {
            setProcessingId(null);
        }
    }

    

   

    // --------------------------------------------------------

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


            <div className="dashboard-section">

                <h2>My Bookings</h2>

                {bookingLoading ? (
                    <p>Loading bookings...</p>

                ) : bookingError ? (
                    <p className="error-message">{bookingError}</p>

                ) : bookings.length === 0 ? (
                    <p>You have not booked any rides yet.</p>

                ) : (
                    bookings.map((booking) => (
                        <div className="dashboard-card" key={booking._id}>

                            <h3>
                                {booking.rideId?.source || "Unavailable ride"}
                                {" → "}
                                {booking.rideId?.destination}
                            </h3>

                            <p>Driver: {booking.rideId?.driver}</p>

                            <p>Date: {booking.rideId?.date}</p>

                            <p>Departure: {booking.rideId?.time}</p>

                            <p>Requested Seats: {booking.requestedSeats}</p>

                            <p>Total Amount: ₹{booking.totalPrice}</p>

                            {/* <span className={`status ${booking.status.toLowerCase()}`}>
                                {booking.status}
                            </span> */}


                            <p>
                                Ride Status:{" "}
                                <span
                                    className={`status ${booking.rideId?.status
                                        ?.toLowerCase()
                                        .replace(/\s+/g, "-")}`}
                                >
                                    {booking.rideId?.status || "Unavailable"}
                                </span>
                            </p>


                          {["Pending", "Approved"].includes(booking.status) && (
                                <div className="cancel-action">
                                    <button
                                        className="cancel-btn"
                                        disabled={processingId !== null}
                                        onClick={() => cancelBooking(booking._id)}
                                    >
                                        {processingId === booking._id
                                            ? "Cancelling..."
                                            : "Cancel Booking"}
                                    </button>
                                </div>
                            )}



                            {["Pending", "Approved"].includes(booking.status) &&
                                booking.rideId?.status === "Active" &&
                                isFutureDeparture(booking.rideId?.date, booking.rideId?.time) && (
                                    <div className="cancel-action">
                                        <button
                                            className="cancel-btn"
                                            disabled={processingId !== null}
                                            onClick={() => cancelBooking(booking._id)}
                                        >
                                            {processingId === booking._id
                                                ? "Cancelling..."
                                                : "Cancel Booking"}
                                        </button>
                                    </div>
                                )}



                        </div>
                    ))
                )}

            </div>


                <div className="dashboard-section">

                    <h2>My Published Rides</h2>

                    {loading ? (
                        <p>Loading rides...</p>
                    ) : error ? (
                        <p className="error-message">{error}</p>
                    ) : publishedRides.length === 0 ? (
                        <p>You have not published any rides yet.</p>
                    ) : (
                        publishedRides.map((ride) => (
                            <div className="dashboard-card" key={ride._id}>

                                <h3>
                                    {ride.source} → {ride.destination}
                                </h3>

                                <p>Date: {ride.date}</p>

                                <p>Departure: {ride.time}</p>

                                <p>Available Seats: {ride.seats}</p>

                                <p>Price per seat: ₹{ride.price}</p>

                                <p>
                                    Status:
                                    <span className={`status ${ride.status.toLowerCase()}`}>
                                        {ride.status}
                                    </span>
                                    
                                </p>

                                {ride.status === "Active" && (
                                    <div className="ride-actions">


                                        {canStartRide(ride.date, ride.time) && (
                                            <button
                                                className="start-btn"
                                                disabled={processingId !== null}
                                                onClick={() => startRide(ride)}
                                            >
                                                {processingId === ride._id
                                                    ? "Processing..."
                                                    : "Start Ride"}
                                            </button>
                                        )}

                                        {!requestError &&
                                         !requestLoading &&
                                         !hasActiveBookings(ride._id) && 
                                         isFutureDeparture(ride.date, ride.time) &&(

                                            <button
                                            className="edit-btn"
                                            disabled={processingId !== null}
                                            onClick={() => handleEdit(ride)}
                                        >
                                            Edit Ride
                                        </button>

                                         )
                                        }
                                        

                                        <button
                                            className="cancel-btn"
                                            disabled={processingId !== null}
                                            onClick={() => cancelRide(ride._id)}
                                        >
                                            {processingId === ride._id
                                                ? "Cancelling..."
                                                : "Cancel Ride"}
                                        </button>


                                        

                                    </div>
                                )}




                                {ride.status === "In Progress" && (
                                    <div className="ride-actions">
                                        <button
                                            className="complete-btn"
                                            disabled={processingId !== null}
                                            onClick={() => completeRide(ride._id)}
                                        >
                                            {processingId === ride._id
                                                ? "Completing..."
                                                : "Complete Ride"}
                                        </button>
                                    </div>
                                )}

                                
                            </div>
                        ))
                    )}

                </div>


            <div className="dashboard-section">

                <h2>Booking Requests</h2>

                {requestLoading ? (
                    <p>Loading requests...</p>

                ) : requestError ? (
                    <p className="error-message">{requestError}</p>

                ) : requests.length === 0 ? (
                    <p>No booking requests received.</p>

                ) : (
                    requests.map((request) => (

                        <div className="dashboard-card" key={request._id}>

                            <h3>
                                {request.rideId?.source} → 
                                {request.rideId?.destination}
                            </h3>

                            <p>Passenger: {request.passengerId?.name}</p>

                            <p>Date: {request.rideId?.date}</p>

                            <p>Requested Seats: {request.requestedSeats}</p>

                            <p>Available Seats: {request.rideId?.seats}</p>

                            <p>Total Amount: ₹{request.totalPrice}</p>

                            <span className={`status ${request.status.toLowerCase()}`}>
                                {request.status}
                            </span>

                            {request.status === "Pending" && (
                                <div className="request-actions">



                                   

                                {isFutureDeparture(
                                    request.rideId?.date,
                                    request.rideId?.time
                                ) && (
                                    <button
                                        className="approve-btn"
                                        disabled={processingId !== null}
                                        onClick={() =>
                                            updateStatus(request._id, "Approved")
                                        }
                                    >
                                        Approve
                                    </button>
                                )}

                                <button
                                    className="reject-btn"
                                    disabled={processingId !== null}
                                    onClick={() =>
                                        updateStatus(request._id, "Rejected")
                                    }
                                >
                                    Reject
        </button>






                                </div>
                            )}

                        </div>
                    ))
                )}

            </div>

        </div>
    );
}

export default Dashboard;