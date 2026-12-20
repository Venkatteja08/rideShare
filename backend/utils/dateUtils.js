function isFutureDeparture(date, time) {

    const departureTime = new Date(
        `${date}T${time}:00+05:30`
    );

    if (Number.isNaN(departureTime.getTime())) {
        return false;
    }

    return departureTime > new Date();
}



module.exports = { isFutureDeparture };