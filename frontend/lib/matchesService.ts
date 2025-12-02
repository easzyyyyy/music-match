import axios from "axios";
import { backendUrl } from "@/lib/config";

export interface Match {
    userId: string;
    username: string;
    avatar: string;
    score: number;
    status: "notAnswered" | "pending" | "match" | "refused" | null;
}

export type StatusType = "notAnswered" | "pending" | "match" | "refused" | null;

// Fetch matches from backend
export async function fetchMatches(authToken: string): Promise<Match[]> {
    const res = await axios.get(`${backendUrl}/matches?limit=20&count=10`, {
        headers: {
            "authorization": `Bearer ${authToken}`,
            "ngrok-skip-browser-warning": "true"
        }
    });
    return res.data;
}

// Record user's decision (match or refuse)
export async function recordDecision(
    userId: string,
    decision: "match" | "refused",
    authToken: string
): Promise<void> {
    await axios.post(
        `${backendUrl}/matches/decide`,
        {
            targetUserId: userId,
            status: decision
        },
        {
            headers: {
                "authorization": `Bearer ${authToken}`,
                "ngrok-skip-browser-warning": "true"
            }
        }
    );
}

// Get status display information (icon and label)
export function getStatusDisplay(status: StatusType) {
    switch (status) {
        case "match":
            return { icon: "❤️", label: "Match!" };
        case "refused":
            return { icon: "❌", label: "Refused" };
        case "pending":
            return { icon: "❤️", label: "Waiting..." };
        case "notAnswered":
            return null;
        default:
            return null;
    }
}

// Check if user has made a decision
export function isDecided(status: StatusType): boolean {
    return status !== null && status !== "notAnswered";
}
