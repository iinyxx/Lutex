import config from "@config";
import axios from "axios";

const CDN = axios.create({
    baseURL: config.cdn,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

export default CDN;
