import { useCallback } from "react";
import { MatchNotification } from "@/hooks/useMatchNotifications";
import { Match } from "@/lib/matchesService";

interface UseMatchHandlersProps {
    setMatches: (updater: (prev: Match[]) => Match[]) => void;
}

/**
 * Custom hook to handle match notifications and updates
 * Encapsulates all match-related callback logic
 */
export function useMatchHandlers({ setMatches }: UseMatchHandlersProps) {
    const handleMatchAccepted = useCallback((notification: MatchNotification) => {
        // Update the specific match in the list
        setMatches(prevMatches =>
            prevMatches.map(match =>
                match.userId === notification.userId
                    ? { ...match, status: notification.status }
                    : match
            )
        );
    }, [setMatches]);

    const handleMatchRefused = useCallback((notification: MatchNotification) => {
        // Update the specific match as refused
        setMatches(prevMatches =>
            prevMatches.map(match =>
                match.userId === notification.userId
                    ? { ...match, status: "refused" }
                    : match
            )
        );
    }, [setMatches]);

    return {
        handleMatchAccepted,
        handleMatchRefused
    };
}
