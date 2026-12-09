require("dotenv").config();
const express = require("express");

const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Ride = require("./models/Ride");
const User = require("./models/User");

const authMiddleware = require("./middleware/authMiddleware");


const app = express();

const cors = require("cors");

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("RideShare Backend is Running");
});



app.get("/api/rides", (req, res) => {
    

    res.json(rides);
});

app.post("/api/rides", authMiddleware, async (req, res) => {

    try {

        const { source, destination, date, time, seats, price } = req.body;

        const user = await User.findById(req.user.userId);

        if(!user) {
            return res.status(401).json({
                message : "User not found"
            });
        }

        console.log(req.body);
        console.log(user);
      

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
        console.log(newRide);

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

app.post("/api/auth/register", async (req,res) => {

    try {

        const {name, email, password} = req.body;

        if(!name || !email || !password) {
            return res.status(400).json({
                message : "All fields are required"
            });
        }

        if(password.length < 8) {
            return res.status(400).json({
                message : "Password must contain atleast 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email : normalizedEmail
        });

        if(existingUser) {
            return res.status(409).json({
                message : "User already exists"
            });

        }

        const hashedPassword = await bcrypt.hash(password,10);

        const newUser = await User.create({
            name : name,
            email : normalizedEmail,
            password : hashedPassword
        });

        res.status(201).json({
            message : "Registration Successful",
            user : {
                id : newUser._id,
                name : newUser.name,
                email : newUser.email
            }
        })

    }
    catch(err) {
        if(err.code  === 11000) {
            return res.status(409).json({
                message : "Email already exist"
            });
        }

        console.log(err.message);

        res.status(500).json({
            message: "Registration failed"
        });
    }
    
})

app.post("/api/auth/login",async (req,res) => {

    try {

        const {email, password} = req.body;
        console.log(req.body);

        console.log(typeof email, typeof password, req.body);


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
                email : user.email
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

        app.listen(process.env.PORT, () => {
            console.log("Server is running on port 5000");
        });

    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
    });