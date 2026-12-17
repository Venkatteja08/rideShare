import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PublishRide from "./pages/PublishRide";

import SearchResults from "./pages/SearchResults";
import Booking from "./pages/Booking";
import Dashboard from "./pages/Dashboard";
import RideSearch from "./components/RideSearch";
import EditRide from "./pages/EditRide";

import ProtectedRoute from "./components/ProtectedRoute";


import "./App.css";

function App() {
    return (
        <BrowserRouter>

            <Navbar />

            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/publish" element={
                                                <ProtectedRoute>
                                                <PublishRide />
                                            </ProtectedRoute>} />

                <Route path="/find-rides" element={<RideSearch />} />

                <Route 
                    path="/search-results" 
                    element={<SearchResults />}/>

                <Route path="/booking" element={
                                                <ProtectedRoute>
                                                    <Booking />
                                                </ProtectedRoute>
                                                                } /> 

                <Route path="/dashboard" element={
                                                   <ProtectedRoute>
                                                    <Dashboard/>
                                                   </ProtectedRoute>} />   

                <Route path="/edit-ride" element={<ProtectedRoute>
                    <EditRide/>
                </ProtectedRoute>} />


            </Routes>

            <Footer />

        </BrowserRouter>
    );
}

export default App;