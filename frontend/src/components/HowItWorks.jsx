function HowItWorks() {

    const steps = [
        {
            id: 1,
            icon: "🔍",
            title: "Find a Ride",
            description: "Search for rides heading towards your destination."
        },
        {
            id: 2,
            icon: "📅",
            title: "Book Your Seat",
            description: "Choose a suitable ride and request a seat."
        },
        {
            id: 3,
            icon: "🚗",
            title: "Enjoy Your Journey",
            description: "Travel together, save money and share the experience."
        }
    ];

    return (
        <section className="how-it-works" id="how-it-works">

            <h2>How It Works</h2>

            <p>Your next journey is just three simple steps away.</p>

            <div className="steps-container">

                {steps.map((step) => (
                    <div className="step-card" key={step.id}>

                        <div className="step-icon">
                            {step.icon}
                        </div>

                        <span>STEP {step.id}</span>

                        <h3>{step.title}</h3>

                        <p>{step.description}</p>

                    </div>
                ))}

            </div>

        </section>
    );
}

export default HowItWorks;