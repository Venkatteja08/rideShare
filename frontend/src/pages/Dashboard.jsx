import { useState, useEffect} from "react";

import { useNavigate } from "react-router-dom";

import { isFutureDeparture, canStartRide } from "../utils/dateUtils";
import { useAuthFetch } from "../hooks/useAuthFetch";

import { API_URL } from "../config/api";

function Dashboard() {

    const navigate = useNavigate();

    const authFetch = useAuthFetch();

    function handleEdit(ride) {
        navigate("/edit-ride", {
            state : {ride}
        })
    }

    const [refresh,setRefresh] = useState(0); //updateStatus

    const[processingId,setProcessingId] = useState(null);//cancelbooking


    const [bookings,setBookings] = useState([]);
    const [bookingLoading,setBookingLoading] = useState(true);
    const [bookingError,setBookingError] = useState("");



    const [rideFilter, setRideFilter] = useState("current");

    const [bookingFilter, setBookingFilter] = useState("current");

    const [requestFilter, setRequestFilter] = useState("pending");

    useEffect(() => {

        async function fetchMyBookings() {

            try {
                const response = await authFetch(`${API_URL}/api/bookings/my-bookings`

            
                );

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

    },[authFetch,refresh]);





    // -----------------------------------------------------------------------
    const [publishedRides,setPublishedRides] = useState([]);
    const [loading,setLoading] = useState(true)
    const [error,setError] = useState("");



    useEffect(() => {

        async function fetchMyRides() {
            try {
                const response = await authFetch(`${API_URL}/api/rides/my-rides`

                );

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

    },[authFetch,refresh])
    // -------------------------------------------------------------------------

    const [requests, setRequests] = useState([]);
    const [requestLoading, setRequestLoading] = useState(true);
    const [requestError, setrequestError] = useState("");

    useEffect(() => {


        async function fetchIncomingRequests() {

            try {

                const response = await authFetch(`${API_URL}/api/bookings/incoming`
                
                );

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
    },[authFetch,refresh])


    async function updateStatus(bookingId,status) {

        try {

            const response = await authFetch(`${API_URL}/api/bookings/${bookingId}/status`,{
                method : "PATCH",
                headers : {
                    "Content-Type" : "application/json"
                  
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

            const response = await authFetch(`${API_URL}/api/bookings/${bookingId}/cancel`, {

                method : "PATCH"
                // headers : {
                //     Authorization : `Bearer ${token}`
                // }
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
            const response = await authFetch(`${API_URL}/api/rides/${rideId}/cancel`,{
                method : "PATCH"
                // headers : {
                //     Authorization: `Bearer ${token}`
                // }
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
            const response = await authFetch(
                `${API_URL}/api/rides/${ride._id}/start`,
                {
                    method: "PATCH"
                    // headers: {
                    //     Authorization: `Bearer ${token}`
                    // }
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
            const response = await authFetch(
                `${API_URL}/api/rides/${rideId}/complete`,
                {
                    method: "PATCH"
                    // headers: {
                    //     Authorization: `Bearer ${token}`
                    // }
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

    
    const filteredRides = publishedRides.filter(ride => {

        if (rideFilter === "current") {
            return ["Active", "In Progress"].includes(ride.status);
        }

        if (rideFilter === "history") {
            return ["Completed", "Cancelled"].includes(ride.status);
        }

        return true;
    });



    const filteredBookings = bookings.filter(booking => {

        if (bookingFilter === "current") {
            return ["Pending", "Approved"].includes(booking.status);
        }

        if (bookingFilter === "history") {
            return ["Completed", "Cancelled", "Rejected"].includes(booking.status);
        }

        return true;
    });
    

   const filteredRequests = requests.filter(request => {

        if (requestFilter === "pending") {
            return request.status === "Pending";
        }

        if (requestFilter === "approved") {
            return request.status === "Approved";
        }

        if (requestFilter === "history") {
            return ["Completed", "Cancelled", "Rejected"].includes(request.status);
        }

        return true;
    });




    const currentRideCount = publishedRides.filter(
        ride => ["Active", "In Progress"].includes(ride.status)
    ).length;

    const currentBookingCount = bookings.filter(
        booking => ["Pending", "Approved"].includes(booking.status)
    ).length;

    const pendingRequestCount = requests.filter(
        request => request.status === "Pending"
    ).length;



    // --------------------------------------------------------

    return (
            <div className="dashboard">

            <h2>My Dashboard</h2>
            <p>Manage your rides and booking requests.</p>

            <div className="dashboard-stats">

                <div className="stat-card">
                    <h3>{currentBookingCount}</h3>
                    <p>Current Bookings</p>
                </div>

                <div className="stat-card">
                    <h3>{currentRideCount}</h3>
                    <p>Current Rides</p>
                </div>

                <div className="stat-card">
                    <h3>{pendingRequestCount}</h3>
                    <p>Pending Requests</p>
                </div>

            </div>


            <div className="dashboard-section">

                <h2>My Bookings</h2>



                <div className="filter-buttons">
                    <button
                        className={bookingFilter === "current" ? "active" : ""}
                        onClick={() => setBookingFilter("current")}
                    >
                        Current
                    </button>

                    <button
                        className={bookingFilter === "history" ? "active" : ""}
                        onClick={() => setBookingFilter("history")}
                    >
                        History
                    </button>

                    <button
                        className={bookingFilter === "all" ? "active" : ""}
                        onClick={() => setBookingFilter("all")}
                    >
                        All
                    </button>
                </div>





                {bookingLoading ? (
                    <p>Loading bookings...</p>

                ) : bookingError ? (
                    <p className="error-message">{bookingError}</p>

                ) : filteredBookings.length === 0 ? (
                    <p>You have not booked any rides yet.</p>

                ) : (
                    filteredBookings.map((booking) => (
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

                            {booking.status === "Approved" &&
                                    booking.rideId?.publisherId?.phone && (
                                        <div className="contact-details">
                                            <p>
                                                Phone: {booking.rideId.publisherId.phone}
                                            </p>

                                            <a
                                                className="call-btn"
                                                href={`tel:+91${booking.rideId.publisherId.phone}`}
                                            >
                                                📞 Call Publisher
                                            </a>
                                        </div>
                                    )
                                }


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


                          {/* {["Pending", "Approved"].includes(booking.status) && (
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
                            )} */}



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



                    <div className="filter-buttons">
                        <button
                            className={rideFilter === "current" ? "active" : ""}
                            onClick={() => setRideFilter("current")}
                        >
                            Current
                        </button>

                        <button
                            className={rideFilter === "history" ? "active" : ""}
                            onClick={() => setRideFilter("history")}
                        >
                            History
                        </button>

                        <button
                            className={rideFilter === "all" ? "active" : ""}
                            onClick={() => setRideFilter("all")}
                        >
                            All
                        </button>
                    </div>

                    {loading ? (
                        <p>Loading rides...</p>
                    ) : error ? (
                        <p className="error-message">{error}</p>
                    ) : filteredRides.length === 0 ? (
                        <p>You have not published any rides yet.</p>
                    ) : (
                        filteredRides.map((ride) => (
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


                <div className="filter-buttons">
                    <button
                        className={requestFilter === "pending" ? "active" : ""}
                        onClick={() => setRequestFilter("pending")}
                    >
                        Pending
                    </button>

                    <button
                        className={requestFilter === "approved" ? "active" : ""}
                        onClick={() => setRequestFilter("approved")}
                    >
                        Approved
                    </button>

                    <button
                        className={requestFilter === "history" ? "active" : ""}
                        onClick={() => setRequestFilter("history")}
                    >
                        History
                    </button>

                    <button
                        className={requestFilter === "all" ? "active" : ""}
                        onClick={() => setRequestFilter("all")}
                    >
                        All
                    </button>
                </div>

                {requestLoading ? (
                    <p>Loading requests...</p>

                ) : requestError ? (
                    <p className="error-message">{requestError}</p>

                ) : filteredRequests.length === 0 ? (
                    <p>No booking requests received.</p>

                ) : (
                    filteredRequests.map((request) => (

                        <div className="dashboard-card" key={request._id}>

                            <h3>
                                {request.rideId?.source} → 
                                {request.rideId?.destination}
                            </h3>

                            <p>Passenger: {request.passengerId?.name}</p>

                            <p>Date: {request.rideId?.date}</p>

                            <p>Requested Seats: {request.requestedSeats}</p>

                            <p>Available Seats: {request.rideId?.seats}</p>

                            {request.status === "Approved" &&
                                request.passengerId?.phone && (
                                    <div className="contact-details">
                                        <p>
                                            Phone: {request.passengerId.phone}
                                        </p>

                                        <a
                                            className="call-btn"
                                            href={`tel:+91${request.passengerId.phone}`}
                                        >
                                            📞 Call Passenger
                                        </a>
                                    </div>
                                )
                            }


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