import { useRouter } from "expo-router";
import { Alert } from "react-native";
import { clearToken } from "@/lib/session";

/**
 * Hook to manage logout functionality
 * @param showConfirmation - Display a confirmation alert (default: true)
 * @returns Logout handler function
 */
export function useLogout(showConfirmation: boolean = true) {
    const router = useRouter();

    const logout = async () => {
        await clearToken();
        router.replace("/login");
    };

    const handleLogout = () => {
        if (showConfirmation) {
            Alert.alert(
                "Logout",
                "Are you sure you want to logout?",
                [
                    { text: "Cancel", onPress: () => {} },
                    {
                        text: "Logout",
                        onPress: logout,
                        style: "destructive"
                    }
                ]
            );
        } else {
            logout();
        }
    };

    return handleLogout;
}
