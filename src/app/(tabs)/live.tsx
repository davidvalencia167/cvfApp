import { colors, radius, spacing } from "@/constants/theme"
import * as Linking from 'expo-linking';
import { AlertCircle, ArrowUpRight, Radio, Video } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { useState } from "react";

const YOUTUBE_LIVE_URL = 'https://www.youtube.com/@institutoivec/live';


export default function LiveScreen() {
    const [error, setError] = useState<string | null>(null);

    const openLiveStream = async () => {
        setError(null);
        try {
            await Linking.openURL(YOUTUBE_LIVE_URL);
        } catch {
            setError('No pudimos abrir YouTube. Intenta de nuevo o busca @institutoivec en YouTube.');
        }
    };

    return(
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.kicker}>TRANSMISIÓN</Text>
                    <Text style={styles.title}>En vivo</Text>
                </View>

                <View style={styles.status}>
                    <View style={styles.statusDot}/>
                    <Text style={styles.statusText}>CANAL OFICIAL</Text>
                </View>
            </View>

            <View style={styles.player}>
                <Video size={46} color={colors.terracotta}/>
                <Text style={styles.playerTitle}>Congreso en YouTube</Text>
                <Text style={styles.playerText}>La transmisión en vivo estará disponible en el canal oficial del Instituto IVEC. Si aún no ha comenzado, podrás ver el canal y regresar cuando inicie.</Text>
                <Pressable style={({ pressed }) => [styles.youtubeButton, pressed && styles.pressed]} onPress={openLiveStream}>
                    <Video size={19} color={colors.textOnButton}/>
                    <Text style={styles.youtubeButtonText}>Ver canal y transmisión</Text>
                    <ArrowUpRight size={17} color={colors.textOnButton}/>
                </Pressable>
            </View>

            {error && (
                <View style={styles.error}>
                    <AlertCircle size={18} color={colors.terracottaLight}/>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            <Text style={styles.sectionTitle}>Canal oficial</Text>
            <Pressable style={styles.channelCard} onPress={openLiveStream}>
                <Radio size={22} color={colors.gold}/>
                <View style={styles.channelCopy}>
                    <Text style={styles.channelTitle}>@institutoivec</Text>
                    <Text style={styles.channelText}>La emisión aparecerá en este canal cuando comience.</Text>
                </View>
                <ArrowUpRight size={18} color={colors.gold}/>
            </Pressable>
        </ScrollView>
    );
}


const styles = StyleSheet.create({
    screen: { flex:1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingBottom: 110 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    kicker: { color: colors.gold, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
    title: { color: colors.text, fontSize: 30, fontWeight: '700', marginTop: 5 },
    status: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 8 },
    statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold },
    statusText: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
    player: { minHeight: 290, borderRadius: radius.lg, backgroundColor: colors.sand, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
    playerTitle: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: spacing.md },
    playerText: { color: colors.textSecondary, lineHeight: 20, fontSize: 13, textAlign: 'center', marginTop: spacing.sm },
    youtubeButton: { minHeight: 52, alignSelf: 'stretch', borderRadius: radius.md, backgroundColor: colors.terracotta, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.lg, paddingHorizontal: spacing.md },
    youtubeButtonText: { color: colors.textOnButton, fontSize: 14, fontWeight: '800' },
    error: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.peachSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
    errorText: { flex: 1, color: colors.terracottaLight, fontSize: 12, lineHeight: 18 },
    sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: spacing.xl, marginBottom: spacing.sm },
    channelCard: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surface },
    channelCopy: { flex: 1 },
    channelTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
    channelText: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
    pressed: { opacity: 0.78 },
});