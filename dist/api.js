"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchJson = fetchJson;
async function fetchJson(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return {
                success: false,
                error: `HTTP Error! Status: ${response.status}`
            };
        }
        const data = await response.json();
        return { success: true, data };
    }
    catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown network error"
        };
    }
}
