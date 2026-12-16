import { useFrameworkReady } from "@/hooks/useFrameworkReady";
import { AuthProvider } from "@/providers/AuthProvider";
import { Stack } from "expo-router";

export default function RootLayout() {
    useFrameworkReady();

    return(
        <AuthProvider>
            <Stack screenOptions={{headerShown: false}}>
                <Stack.Screen name="index"/>
                <Stack.Screen name="welcome"/>
                <Stack.Screen name="login"/>
                <Stack.Screen name="sponsor-login"/>
                <Stack.Screen name="sponsor-register"/>
                <Stack.Screen name="register"/>
                <Stack.Screen name="(tabs)"/>
                <Stack.Screen name="scan"/>
                <Stack.Screen name="badge"/>
                <Stack.Screen name="report"/>
                <Stack.Screen name="speakers"/>
                <Stack.Screen name="legal"/>
                <Stack.Screen name="sponsor"/>
                <Stack.Screen name="admin-sponsors"/>
            </Stack>
        </AuthProvider>
    )
}
