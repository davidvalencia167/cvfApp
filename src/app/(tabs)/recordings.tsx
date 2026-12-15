import { colors, radius, spacing, typography } from "@/constants/theme";
import { Recording, getRecordingPlayback, getRecordings } from "@/lib/attendeeApi";
import { useAuth } from "@/providers/AuthProvider";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useRouter } from "expo-router";
import { AlertCircle, Clapperboard, LockKeyhole, PlayCircle, Search, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

type ActiveRecording = { recording: Recording; url: string };

export default function RecordingsScreen() {
    const router = useRouter();
    const { session, loading: authLoading } = useAuth();
    const [recordings, setRecordings] = useState<Recording[]>([]);
    const [query, setQuery] = useState('');
    const [activeRecording, setActiveRecording] = useState<ActiveRecording | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadRecordings = useCallback(async () => {
        try {
            const result = await getRecordings();
            setRecordings(result);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No pudimos cargar las grabaciones.');
        } finally {
            setLoading(false);
        }
    }, []);

    const userId = session?.user.id;

    useEffect(() => {
        if (userId) void Promise.resolve().then(loadRecordings);
    }, [loadRecordings, userId]);

    const visibleRecordings = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase();
        if (!normalizedQuery) return recordings;
        return recordings.filter((recording) =>
            [recording.title, recording.speaker ?? '', recording.description ?? '']
                .some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
        );
    }, [query, recordings]);

    const handlePlay = async (recording: Recording) => {
        setSelectedId(recording.id);
        setError(null);
        setActiveRecording(null);
        try {
            const playback = await getRecordingPlayback(recording.id);
            setActiveRecording({ recording, url: playback.url });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No pudimos iniciar la reproducción.');
        } finally {
            setSelectedId(null);
        }
    };

    const refresh = async () => {
        setRefreshing(true);
        await loadRecordings();
        setRefreshing(false);
    };

    if (!authLoading && !session) {
        return (
            <View style={[styles.screen, styles.centered]}>
                <LockKeyhole size={32} color={colors.gold} />
                <Text style={styles.emptyTitle}>Inicia sesión para ver las grabaciones</Text>
                <Pressable style={styles.primaryButton} onPress={() => router.push('/login')}>
                    <Text style={styles.primaryButtonText}>Iniciar sesión</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} />}
        >
            <View style={styles.header}>
                <View>
                    <Text style={styles.kicker}>BIBLIOTECA ACADÉMICA</Text>
                    <Text style={styles.title}>Grabaciones</Text>
                </View>
                <View style={styles.protectedBadge}>
                    <LockKeyhole size={14} color={colors.gold} />
                    <Text style={styles.protectedText}>PRIVADO</Text>
                </View>
            </View>

            <View style={styles.search}>
                <Search size={18} color={colors.textSecondary} />
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Buscar por tema o ponente"
                    placeholderTextColor="#806F63"
                    style={styles.input}
                    accessibilityLabel="Buscar grabaciones"
                />
                {query.length > 0 && (
                    <Pressable onPress={() => setQuery('')} accessibilityLabel="Limpiar búsqueda">
                        <X size={17} color={colors.textSecondary} />
                    </Pressable>
                )}
            </View>

            {error && (
                <View style={styles.error}>
                    <AlertCircle size={18} color={colors.terracottaLight} />
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {activeRecording && (
                <View style={styles.playerCard}>
                    <View style={styles.playerHeader}>
                        <View style={styles.playerCopy}>
                            <Text style={styles.playerTitle}>{activeRecording.recording.title}</Text>
                            {!!activeRecording.recording.speaker && <Text style={styles.playerSpeaker}>{activeRecording.recording.speaker}</Text>}
                        </View>
                        <Pressable onPress={() => setActiveRecording(null)} accessibilityLabel="Cerrar reproductor">
                            <X size={22} color={colors.textSecondary} />
                        </Pressable>
                    </View>
                    <ProtectedPlayer uri={activeRecording.url} />
                    {!!activeRecording.recording.description && (
                        <Text style={styles.playerDescription}>{activeRecording.recording.description}</Text>
                    )}
                </View>
            )}

            <Text style={styles.sectionTitle}>{loading ? 'Cargando biblioteca…' : `${visibleRecordings.length} grabaciones`}</Text>

            {!loading && visibleRecordings.length === 0 && !error && (
                <View style={styles.empty}>
                    <View style={styles.emptyIcon}><Clapperboard size={25} color={colors.gold} /></View>
                    <Text style={styles.emptyTitle}>{query ? 'No encontramos resultados' : 'Aún no hay grabaciones'}</Text>
                    <Text style={styles.emptyText}>
                        {query
                            ? 'Prueba con otro tema o nombre de ponente.'
                            : 'Las grabaciones aparecerán aquí cuando la organización las publique.'}
                    </Text>
                </View>
            )}

            <View style={styles.list}>
                {visibleRecordings.map((recording) => (
                    <Pressable
                        key={recording.id}
                        style={({ pressed }) => [styles.recordingCard, pressed && styles.pressed]}
                        onPress={() => void handlePlay(recording)}
                        disabled={selectedId !== null}
                    >
                        <View style={styles.thumbnail}>
                            <PlayCircle size={32} color={colors.gold} />
                        </View>
                        <View style={styles.recordingCopy}>
                            <Text style={styles.recordingTitle}>{recording.title}</Text>
                            {!!recording.speaker && <Text style={styles.recordingSpeaker}>{recording.speaker}</Text>}
                            {!!recording.recorded_at && <Text style={styles.recordingMeta}>{formatDate(recording.recorded_at)}</Text>}
                        </View>
                        {selectedId === recording.id
                            ? <Text style={styles.loadingText}>Abriendo…</Text>
                            : <PlayCircle size={22} color={colors.terracottaLight} />}
                    </Pressable>
                ))}
            </View>
        </ScrollView>
    );
}

function ProtectedPlayer({ uri }: { uri: string }) {
    const player = useVideoPlayer(uri, (videoPlayer) => {
        videoPlayer.play();
    });
    const statusChange = useEvent(player, 'statusChange', { status: player.status });

    return (
        <View>
            <VideoView
                style={styles.video}
                player={player}
                nativeControls
                contentFit="contain"
                fullscreenOptions={{ enable: true, orientation: 'landscape' }}
            />
            {statusChange?.status === 'error' && (
                <Text style={styles.errorText}>{statusChange.error?.message ?? 'No se pudo reproducir el video.'}</Text>
            )}
        </View>
    );
}

function formatDate(value: string) {
    return new Date(`${value}T12:00:00`).toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingBottom: 110 },
    centered: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    kicker: { color: colors.gold, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
    title: { color: colors.text, fontSize: 30, fontWeight: '700', marginTop: 5 },
    protectedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 8 },
    protectedText: { color: colors.gold, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
    search: { height: 50, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: 10 },
    input: { flex: 1, color: colors.text, fontSize: 13 },
    error: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.peachSoft, borderRadius: radius.sm, padding: spacing.md, marginTop: spacing.md },
    errorText: { flex: 1, color: colors.terracottaLight, fontSize: 12, lineHeight: 18, marginTop: spacing.sm },
    sectionTitle: { color: colors.text, fontSize: typography.section, fontWeight: '700', marginTop: spacing.xl, marginBottom: spacing.sm },
    empty: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', marginTop: spacing.md },
    emptyIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' },
    emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: spacing.md },
    emptyText: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: spacing.sm },
    primaryButton: { backgroundColor: colors.terracotta, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
    primaryButtonText: { color: colors.textOnButton, fontWeight: '800' },
    list: { gap: spacing.sm },
    recordingCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.sm },
    thumbnail: { width: 70, height: 70, borderRadius: radius.sm, backgroundColor: colors.cacao, alignItems: 'center', justifyContent: 'center' },
    recordingCopy: { flex: 1 },
    recordingTitle: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: '700' },
    recordingSpeaker: { color: colors.terracottaLight, fontSize: 12, marginTop: 4 },
    recordingMeta: { color: colors.textSecondary, fontSize: 10, marginTop: 4 },
    loadingText: { color: colors.gold, fontSize: 11 },
    playerCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.lg },
    playerHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.md },
    playerCopy: { flex: 1 },
    playerTitle: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: '800' },
    playerSpeaker: { color: colors.terracottaLight, fontSize: 12, marginTop: 4 },
    video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000000', borderRadius: radius.sm, overflow: 'hidden' },
    playerDescription: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: spacing.md },
    pressed: { opacity: 0.78 },
});
