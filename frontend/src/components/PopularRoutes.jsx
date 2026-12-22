import RouteCard from "./RouteCard";

function PopularRoutes() {

    const routes = [
        {
            id: 1,
            source: "Hyderabad",
            destination: "Vijayawada",
            price: 350
        },
        {
            id: 2,
            source: "Hyderabad",
            destination: "Karimnagar",
            price: 350
        },
        {
            id: 3,
            source: "Hyderabad",
            destination: "Warangal",
            price: 200
        },
        {
            id: 4,
            source: "Hyderabad",
            destination: "Bangalore",
            price: 750
        }
    ];

    return (
        <section className="popular-routes">

            <h2>Popular Routes</h2>

            <p>Explore some of the most travelled routes</p>

            <div className="routes-container">

                {routes.map((route) => (
                    <RouteCard
                        key={route.id}
                        source={route.source}
                        destination={route.destination}
                        price={route.price}
                    />
                ))}

            </div>

        </section>
    );
}

export default PopularRoutes;