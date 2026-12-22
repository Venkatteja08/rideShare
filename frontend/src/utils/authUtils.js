import { jwtDecode } from "jwt-decode";

export function isTokenExpired(token) {

    if(!token) {
        return true;
    }

    try {

        const decoded = jwtDecode(token);

        const currentTime = Date.now() /1000;


        return !Number.isFinite(decoded.exp) ||
            decoded.exp <= currentTime;
    }catch (err) {
        return true;
    }
}