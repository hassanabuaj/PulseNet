import { getHealth } from "../services/health.service.js";

export function healthCheck(req, res) {
    const result = getHealth();

    res.status(200).json(result);
}