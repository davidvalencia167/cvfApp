import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";

const SPLASH_DURATION_MS = 1200;

export default function SplashScreen() {
    const router = useRouter();
    const { loading, session } = useAuth();

    useEffect(() => {
        if (loading) return;

        const timeout = setTimeout(() => {
            router.replace(session ? "/(tabs)" : ("/welcome" as Href));
        }, SPLASH_DURATION_MS);

        return () => clearTimeout(timeout);
    }, [loading, router, session]);

    return (
        <View style={styles.screen}>
            <Image
                source={require("@/assets/images/logo-cvf.jpg")}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="Logo del Congreso Veterinario Felino"
            />
            <Text style={styles.caption}>CONGRESO VETERINARIO FELINO</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#000000",
    },
    logo: {
        width: 240,
        height: 240,
    },
    caption: {
        color: "#E8C163",
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 2,
        marginTop: 24,
    },
});
