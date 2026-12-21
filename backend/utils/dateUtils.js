function isFutureDeparture(date, time) {

    const departureTime = new Date(
        `${date}T${time}:00+05:30`
    );

    if (Number.isNaN(departureTime.getTime())) {
        return false;
    }

    return departureTime > new Date();
}







function canStartRide(date,time) {
    const departureTime = new Date(`${date}T${time}:00+05:30`);

    const allowedStartTime = new Date(
        departureTime.getTime() - 15 * 60 * 1000
    );

     return new Date() >= allowedStartTime;

}

module.exports = {
    isFutureDeparture,
    canStartRide
};