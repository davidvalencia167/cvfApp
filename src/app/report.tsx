import { colors, radius, spacing } from '@/constants/theme';
import { getAttendanceReport, ReportResult } from '@/lib/attendeeApi';
import { useAuth } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';
import { ArrowLeft, Users, DoorOpen, Building2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ReportScreen() {
  const router = useRouter();
  const { profile, loading } = useAuth();
  const [report, setReport] = useState<ReportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      setError(null);
      setReport(await getAttendanceReport());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar el reporte.');
    }
  };

  useEffect(() => {
    if (!loading && profile?.role !== 'staff' && profile?.role !== 'admin') {
      router.replace('/(tabs)/profile');
      return;
    }
    if (!loading) {
      getAttendanceReport()
        .then(setReport)
        .catch((err: unknown) => setError(err instanceof Error ? err.message : 'No pudimos cargar el reporte.'));
    }
  }, [loading, profile?.role, router]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) return <View style={styles.screen} />;
  if (profile?.role !== 'staff' && profile?.role !== 'admin') return null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} />}
    >
      <Pressable style={styles.back} onPress={() => router.back()}>
        <ArrowLeft size={22} color={colors.text} />
      </Pressable>
      <Text style={styles.kicker}>PANEL DE ORGANIZACIÓN</Text>
      <Text style={styles.title}>Reporte de asistencia</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      {report && (
        <>
          <View style={styles.metrics}>
            <Metric icon={<Users size={22} color={colors.gold} />} label="Asistentes" value={report.attendees} />
            <Metric icon={<DoorOpen size={22} color={colors.gold} />} label="Ingresos" value={report.check_ins} />
            <Metric icon={<Building2 size={22} color={colors.gold} />} label="Empresas" value={report.leads} />
          </View>

          <View style={styles.rooms}>
            <Text style={styles.sectionTitle}>Ingresos por sala</Text>
            {['Registro', 'Sala 1', 'Sala 2'].map((room) => (
              <View key={room} style={styles.roomRow}>
                <Text style={styles.roomName}>{room}</Text>
                <Text style={styles.roomValue}>{report.rooms[room] ?? 0}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <View style={styles.metric}>
      {icon}
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, marginBottom: spacing.xl },
  kicker: { color: colors.gold, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: 5, marginBottom: spacing.lg },
  error: { color: colors.terracottaLight, backgroundColor: colors.peachSoft, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.md },
  metrics: { flexDirection: 'row', gap: spacing.sm },
  metric: { flex: 1, minHeight: 118, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, justifyContent: 'space-between' },
  metricValue: { color: colors.text, fontSize: 26, fontWeight: '800' },
  metricLabel: { color: colors.textSecondary, fontSize: 11 },
  rooms: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.lg },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: spacing.sm },
  roomRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.md },
  roomName: { color: colors.textSecondary, fontSize: 14 },
  roomValue: { color: colors.gold, fontSize: 16, fontWeight: '800' },
});
