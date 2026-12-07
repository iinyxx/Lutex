import config from "../../config";
import axios from "axios";

const API = axios.create({
    baseURL: config.api,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

export default API;
