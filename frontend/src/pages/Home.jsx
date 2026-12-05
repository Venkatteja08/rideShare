import Hero from "../components/Hero";
import RideSearch from "../components/RideSearch";
import PopularRoutes from "../components/PopularRoutes";
import HowItWorks from "../components/HowItWorks";

function Home() {
    return (
        <div>
            <Hero />
            <RideSearch />
            <PopularRoutes />
            <HowItWorks />
        </div>
    );
}

export default Home;