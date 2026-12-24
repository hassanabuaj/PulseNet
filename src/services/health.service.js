export function getHealth() {
    return {
        status: "UP",
        service: "PulseNet",
        timestamp: new Date().toISOString()
    };
}