require("dotenv").config();
const express = require("express");


const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Ride = require("./models/Ride");
const User = require("./models/User");
const Booking = require("./models/Booking");

const { rateLimit } = require("express-rate-limit");

const helmet = require("helmet");

const authMiddleware = require("./middleware/authMiddleware");

const { isFutureDeparture, canStartRide} = require("./utils/dateUtils");




const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());

app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));

const cors = require("cors");

app.use(cors({
    origin:  process.env.CLIENT_URL
}));

app.use(express.json());


app.get("/api/check-ip", (req, res) => {
    res.json({
        ip: req.ip,
        ips: req.ips,
        forwardedFor: req.headers["x-forwarded-for"],
        trustProxy: app.get("trust proxy")
    });
});


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: "Too many login attempts. Please try again later."
    }
});

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts. Please try again later."
    }
});


app.get("/", (req, res) => {
    res.send("RideShare Backend is Running");
});



app.post("/api/rides", authMiddleware, async (req, res) => {

    try {

        const { source, destination, date, time, seats, price } = req.body;

        

        if(!isFutureDeparture(date,time)) {
            return res.status(400).json({
                message : "Departure date and time must be in future"
            });
        }

        const user = await User.findById(req.user.userId);

        if(!user) {
            return res.status(401).json({
                message : "User not found"
            });
        }

        
      
        
        const newRide = await Ride.create({
            source,
            destination,
            date,
            time,
            seats,
            price,
            driver : user.name,
            publisherId : user._id

        });
       

        res.status(201).json({
            message: "Ride published successfully",
            ride: newRide
        });

    } catch (err) {

        console.log(err.message);

        res.status(400).json({
            message: err.message
        });

    }
});


app.get("/api/rides/search",async (req, res) => {


     try {

        const { source, destination, date, seats} = req.query;

        if(!source || !destination || !date || !seats) {
            return res.status(400).json({
                message : "All search fields are required"
            });
        }

        const requestedSeats = Number(seats);

        if (!Number.isInteger(requestedSeats) ||
            requestedSeats < 1 || requestedSeats > 6) {
            return res.status(400).json({
                message: "Invalid number of seats"
            });
        }

        const rides = await Ride.find({
            source : source.trim(),
            destination : destination.trim(),
            date : date,
            seats : {$gte: requestedSeats},
            status : "Active"
        }).collation({locale: "en", strength: 2});

        const availableRides = rides.filter(
            ride => isFutureDeparture(ride.date,ride.time)
        );

        res.status(200).json(availableRides);
    }catch(err) {
        res.status(500).json({
            message : err.message
        });
    }
    
    
});


//api to reterive my rides

app.get("/api/rides/my-rides", authMiddleware, async (req,res) => {

    try {

        const rides = await Ride.find({
            publisherId : req.user.userId
        }).sort({ createdAt: -1 });
        
         res.status(200).json(rides);
    }
    catch(err) {
        res.status(500).json({
            message: err.message
        });
    }
})


app.get("/api/rides/:rideId", async (req, res) => {
    
    try {
        const { rideId } = req.params;

        if (!mongoose.isValidObjectId(rideId)) {
            return res.status(400).json({
                message: "Invalid ride ID"
            });
        }

        const ride = await Ride.findOne({
            _id: rideId,
            status: "Active"
        });

        if (!ride) {
            return res.status(404).json({
                message: "Ride not found or unavailable"
            });
        }

        if (!isFutureDeparture(ride.date, ride.time)) {
            return res.status(400).json({
                message: "Ride has already departed"
            });
        }

        res.status(200).json(ride);

    } catch (err) {
        res.status(500).json({
            message: "Unable to fetch ride details"
        });
    }
});


app.patch("/api/rides/:rideId/cancel", authMiddleware, async(req,res) => {

    const {rideId} = req.params;

    if(!mongoose.isValidObjectId(rideId)) {
        return res.status(400).json({
            message : "Invalid ride Id"
        })
    }

    let session;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const ride = await Ride.findById(rideId).session(session);

            if(!ride) {
                throw new Error("Ride not found");
            }

            if(ride.publisherId.toString() !== req.user.userId) {
                throw new Error("Unauthorized cancellation");
            }

            if(ride.status !== "Active") {
                throw new Error("Ride is no longer active");
            }

            ride.status = "Cancelled";
            
            await ride.save({session});

            await Booking.updateMany(
                {
                    rideId : ride._id,
                    status : {$in : ["Pending","Approved"]}
                },
                {
                     $set: { status: "Cancelled" }
                },
                {
                    session
                }
            );
        });

        res.status(200).json({
            message : "Ride cancelled successfully"
        })
    }catch(err) {

        const errorCodes = {
            "Ride not found" : 404,
            "Unauthorized cancellation" : 403,
            "Ride is no longer active" : 400
        };

        const statusCodes = errorCodes[err.message] || 500;

        res.status(statusCodes).json({
            message : statusCodes === 500
                ? "Unable to cancel ride"
                : err.message
        });
    }finally {
        if(session) {
            await session.endSession();
        }
    }

});


app.patch("/api/rides/:rideId/start", authMiddleware, async (req, res) => {

    const { rideId } = req.params;

    if (!mongoose.isValidObjectId(rideId)) {
        return res.status(400).json({
            message: "Invalid ride ID"
        });
    }

    let session;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const ride = await Ride.findOne({
                _id: rideId,
                publisherId: req.user.userId
            }).session(session);

            if (!ride) {
                throw new Error("Ride not found or unauthorized");
            }

            if (ride.status !== "Active") {
                throw new Error("Ride cannot be started");
            }

            if (!canStartRide(ride.date, ride.time)) {
                throw new Error(
                    "Ride can only be started from 15 minutes before departure"
                );
            }

            ride.status = "In Progress";
            ride.startedAt = new Date();

            await ride.save({ session });

            await Booking.updateMany(
                {
                    rideId: ride._id,
                    status: "Pending"
                },
                {
                    $set: { status: "Rejected" }
                },
                { session }
            );
        });

        res.status(200).json({
            message: "Ride started successfully"
        });

    } catch (err) {

        const errorCodes = {
            "Ride not found or unauthorized": 404,
            "Ride cannot be started": 400,
            "Ride can only be started from 15 minutes before departure": 400
        };

        const statusCode = errorCodes[err.message] || 500;

        res.status(statusCode).json({
            message: statusCode === 500
                ? "Unable to start ride"
                : err.message
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});


app.patch("/api/rides/:rideId/complete", authMiddleware, async (req, res) => {

    const { rideId } = req.params;

    if (!mongoose.isValidObjectId(rideId)) {
        return res.status(400).json({
            message: "Invalid ride ID"
        });
    }

    let session;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const ride = await Ride.findOne({
                _id: rideId,
                publisherId: req.user.userId
            }).session(session);

            if (!ride) {
                throw new Error("Ride not found or unauthorized");
            }

            if (ride.status !== "In Progress") {
                throw new Error("Ride cannot be completed");
            }

            ride.status = "Completed";
            ride.completedAt = new Date();

            await ride.save({ session });

            await Booking.updateMany(
                {
                    rideId: ride._id,
                    status: "Approved"
                },
                {
                    $set: { status: "Completed" }
                },
                { session }
            );
        });

        res.status(200).json({
            message: "Ride completed successfully"
        });

    } catch (err) {

        const errorCodes = {
            "Ride not found or unauthorized": 404,
            "Ride cannot be completed": 400
        };

        const statusCode = errorCodes[err.message] || 500;

        res.status(statusCode).json({
            message: statusCode === 500
                ? "Unable to complete ride"
                : err.message
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});

app.patch("/api/rides/:rideId", authMiddleware, async(req,res) => {

    const { rideId } = req.params;

    const {
        source,
        destination,
        date,
        time,
        seats,
        price
    } = req.body;


    

    if (!isFutureDeparture(date, time)) {
        return res.status(400).json({
            message: "Departure date and time must be in the future"
        });
    }

    if (!isFutureDeparture(date, time)) {
        throw new Error("Departed rides cannot be edited");
    }

    if(!mongoose.isValidObjectId(rideId)) {
        return res.status(400).json({
            message : "Invalid ride ID"
        });
    }

    if(typeof source !== "string" || typeof destination !== "string" || !source.trim()
        || !destination.trim() || !date || !time
    ) {
        return res.status(400).json({
            message : "All fields are required"
        })
    }

    if(source.trim().toLowerCase() === destination.trim().toLowerCase()) {
        return res.status(400).json({
            message : "Source and destination cannot be same"
        })
    }

     if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
        return res.status(400).json({
            message: "Seats must be between 1 and 6"
        });
    }

    if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
            message: "Invalid price"
        });
    }

    let session;

    try {
        session = await mongoose.startSession();
        await session.withTransaction(async () => {

            const ride = await Ride.findOne({
                _id : rideId,
                publisherId : req.user.userId,

            }).session(session);

            if(!ride) {
                throw new Error("Ride not found or unauthorized");
            }

            if(ride.status !== "Active") {
                throw new Error("Ride cannot be edited");
            }

            const existingBooking = await Booking.findOne({
                rideId : ride._id,
                status: { $in: ["Approved","Pending"]}
            }).session(session);

            if(existingBooking) {
                throw new Error("Ride has active bookings");
            }

            ride.source = source.trim();
            ride.destination = destination.trim();
            ride.date = date;
            ride.time = time;
            ride.seats = seats;
            ride.price = price;


            ride.rideVersion += 1;

            await ride.save({ session });


        });

        res.status(200).json({
            message : "Ride updated successfully"
        });

    }catch(err) {

        const errorCodes = {
            "Ride not found or unauthorized": 404,
            "Ride cannot be edited": 400,
            "Ride has active bookings": 409,
            "Departed rides cannot be edited": 400
        };

        const statusCode = errorCodes[err.message] || 500;

        res.status(statusCode).json({
            message : statusCode === 500
            ? "Unable to update ride"
            : err.message
        });
    } finally {

        if(session) {
            await session.endSession();
        }
    }

})





// ---------------------------------------------------------------------------------------
app.post("/api/bookings", authMiddleware, async(req,res) => {

    const { rideId, requestedSeats, rideVersion } = req.body;


    if (!Number.isInteger(rideVersion) || rideVersion < 0) {
        return res.status(400).json({
            message: "Invalid ride version"
        });
    }

    if(!mongoose.isValidObjectId(rideId)) {
        return res.status(400).json({
            message : "Invalid ride ID"
        })
    }



    if(!Number.isInteger(requestedSeats) || requestedSeats < 1) {
        return res.status(400).json({
            message : "Invalid ride ID"
        })
    }

    let session;
    let newBooking;

    try {
        session = await mongoose.startSession();

        const ride = await Ride.findOneAndUpdate(
            {

                _id : rideId,
                status : "Active",
            },
            {
               $inc : {bookingVersion : 1}
            },
            {
                session,
                new : true
            }
        );


        if(!ride) {
            throw new Error("Ride not found or unavailable")
        }

        if (ride.rideVersion !== rideVersion) {
            throw new Error(
                "Ride details have changed. Please search again."
            );
        }

        // if(!isFutureDeparture(ride.date,ride.time)) {
        //     throw new Error("Ride has already departed")
        // }

        const isFuture = isFutureDeparture(ride.date, ride.time);
        if (!isFuture) {
            throw new Error("Ride has already departed - Backend");
        }

        if(!ride.publisherId) {
            throw new Error("This ride cannot be booked")
        }

        if(ride.publisherId.toString() === req.user.userId) {
            throw new Error("You cannot book your own ride")
        }

        if (requestedSeats > ride.seats) {
            throw new Error("Not enough seats available");
        }

        const existingBooking = await Booking.findOne({
            rideId : rideId,
            passengerId : req.user.userId,
            status: {$in: ["Pending", "Approved"]}
        }).session(session);

        if(existingBooking) {
            throw new Error("You have already requested this ride")
        }

        const totalPrice = ride.price * requestedSeats;

        newBooking = new Booking({
            rideId : ride._id,
            passengerId : req.user.userId,
            requestedSeats :requestedSeats,
            totalPrice : totalPrice
        });

        await newBooking.save({session});

        res.status(201).json({
            message: "Ride request submitted successfully",
            booking: newBooking
        });
    }catch(err) {

        const errorCodes = {
            "Ride not found or unavailable": 404,
            "This ride cannot be booked": 400,
            "You cannot book your own ride": 400,
            "Not enough seats available": 400,
            "You have already requested this ride": 409,
            "Ride has already departed": 400,
            "Ride details have changed. Please search again.": 409
        };

        const statusCode = errorCodes[err.message] || 500;

        res.status(statusCode).json({
            message: statusCode === 500
                ? "Unable to request ride"
                : err.message
        });
    }finally {
        if (session) {
            await session.endSession();
        }
    }
    
})


app.get("/api/bookings/my-bookings", authMiddleware, async(req,res) => {

    try {
        const bookings = await Booking.find({
            passengerId : req.user.userId
        })
        .populate({
            path: "rideId",
            populate: {
                path: "publisherId",
                select: "name phone"
            }
        })
        .sort({ createdAt: -1 })
        .lean();


        const safeBookings = bookings.map((booking) => {

            if(booking.status !== "Approved" && booking.rideId?.publisherId) {
                delete booking.rideId.publisherId.phone
            }

            return booking;
        })

        
        res.status(200).json(safeBookings);
    }catch(err) {
        

        res.status(500).json({
            message : "unable to fetch bookings"
        })
    }
})


app.get("/api/bookings/incoming", authMiddleware, async(req,res) => {

    try {
        const myRides = await Ride.find({
            publisherId : req.user.userId
        });

        const rideIds = myRides.map((ride) => ride._id);

        const requests = await Booking.find({
            rideId : { $in: rideIds}
        })
        .populate("rideId")
        .populate("passengerId", "name phone")
        .sort({ createdAt: -1 })
        .lean();

        const safeRequests = requests.map((request) => {

            if(request.status !== "Approved" && request.passengerId) {
                delete request.passengerId.phone
            }

            return request;
        })

        res.status(200).json(safeRequests);
    }catch(err) {
        console.log(err.message);

        res.status(500).json({
            message : "unable to fetch bookings requests"
        })
    }
})


app.patch("/api/bookings/:bookingId/status", authMiddleware, async (req, res) => {

    const { bookingId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(bookingId)) {
        return res.status(400).json({
            message: "Invalid booking ID"
        });
    }

    if (!["Approved", "Rejected"].includes(status)) {
        return res.status(400).json({
            message: "Invalid booking status"
        });
    }

    let session;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const booking = await Booking.findById(bookingId)
                .session(session);

            if (!booking) {
                throw new Error("Booking not found");
            }

            const ride = await Ride.findOne({
                _id: booking.rideId,
                publisherId: req.user.userId
            }).session(session);

            if (!ride) {
                throw new Error("Ride not found or unauthorized");
            }

            if(ride.status !== "Active") {
                throw new Error("This ride is no longer active")
            }

            if (booking.status !== "Pending") {
                throw new Error("Booking already processed");
            }

            if (status === "Approved") {


                 if (!isFutureDeparture(ride.date, ride.time)) {
                    throw new Error("Ride has already departed");
                }

                if (ride.seats < booking.requestedSeats) {
                    throw new Error("Not enough seats available");
                }

                ride.seats = ride.seats - booking.requestedSeats;

                await ride.save({ session });
            }

            booking.status = status;

            await booking.save({ session });

        });

        res.status(200).json({
            message: `Booking ${status.toLowerCase()} successfully`
        });

    } catch (err) {

        console.error(err.message);

        const errorCodes = {
            "Booking not found": 404,
            "Ride not found or unauthorized": 403,
            "This ride is no longer active" : 400,
            "Ride has already departed" : 400,
            "Booking already processed": 409,
            "Not enough seats available": 400
        };

        const statusCode = errorCodes[err.message] || 500;

        res.status(statusCode).json({
            message: statusCode === 500
                ? "Unable to update booking"
                : err.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
});


app.patch("/api/bookings/:bookingId/cancel", authMiddleware, async (req,res) => {

    const { bookingId } = req.params;
  

    if(!mongoose.isValidObjectId(bookingId)) {
        return res.status(400).json({
            message : "Invalid booking ID"
        });
    }

    let session;

    try {

        session = await mongoose.startSession();

        await session.withTransaction(async() => {
            
            const booking = await Booking.findById(bookingId).session(session);
            

            if(!booking) {
                throw new Error("Booking not found");
            }

            if(booking.passengerId.toString() !== req.user.userId) {
                throw new Error("Unauthorized Cancellation");
            }

            if(!["Approved","Pending"].includes(booking.status)) {
                throw new Error("Booking cannot be cancelled")
            }

            const ride = await Ride.findById(booking.rideId).session(session);

            if(!ride) {
                throw new Error("Ride not found")
            }

              const departureTime = new Date(
                `${ride.date}T${ride.time}:00+05:30`
            );

            if (Number.isNaN(departureTime.getTime())) {
                throw new Error("Invalid departure time");
            }

            if (departureTime <= new Date()) {
                throw new Error("Ride has already departed");
            }

            if(booking.status === "Approved") {
                
                ride.seats = ride.seats + booking.requestedSeats;

                await ride.save({session});
            }

            booking.status = "Cancelled";
            
            await booking.save({session});
        });

        res.status(200).json({
            message : "Booking cancelled successfully"
        })
    }catch(err) {
        
        const errorCodes = {
            "Booking not found" : 404,
            "Unauthorized Cancellation" : 403,
            "Booking cannot be cancelled" : 400,
            "Ride not found" : 404,
            "Invalid departure time" : 400,
            "Ride has already departed" : 400

        };

        const statusCode = errorCoes[err.message] || 500;

        res.status(stausCode).json({
            message : statusCode === 500 
                ? "Unable to cancel booking" 
                : err.message
        })
    }finally {

        if(session) {
            await session.endSession();
        }
    }
})


app.post("/api/auth/register", registerLimiter, async (req, res) => {

    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid input data"
            });
        }

        if (name.trim().length < 2 || name.trim().length > 50) {
            return res.status(400).json({
                message: "Name must contain 2 to 50 characters"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Enter a valid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password must not exceed 72 bytes"
            });
        }

        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            return res.status(400).json({
                message: "Enter a valid 10-digit mobile number"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim()
        });

        res.status(201).json({
            message: "Registration Successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (err) {

        if (err.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.log(err.message);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

   

app.post("/api/auth/login", loginLimiter, async (req,res) => {

    try {

        const {email, password} = req.body;
       

        


        if(typeof email !== "string" || typeof password !== "string" ||
            !email.trim() || !password
        ) {
            return res.status(400).json({
                message : "Email and password are required"
            })
        }

        const user = await User.findOne({
            email : email.trim().toLowerCase()
        });

        if(!user) {
            return res.status(401).json({
                message : "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password,user.password);

        if(!isMatch) {
            return res.status(401).json({
                message : "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {userId : user._id},
            process.env.JWT_SECRET,
            {expiresIn: "1d"}

        );

        res.status(200).json({
            message : "Login successful",
            token : token,
            user : {
                id : user._id,
                name : user.name,
                email : user.email,
                phone: user.phone || ""
            }
        });


    }catch(err) {
        console.log(err.message);
        res.status(500).json({
            message : "Login failed"
        });

    }
})

mongoose.connect(process.env.MONGO_URI)
    .then(() => {

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
    });