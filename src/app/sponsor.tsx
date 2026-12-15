import { colors, radius, spacing } from "@/constants/theme";
import { getSponsorLeads, type SponsorLead } from "@/lib/attendeeApi";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "expo-router";
import { ArrowLeft, ScanLine, Users } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function SponsorScreen() {
  const router = useRouter();
  const { profile, loading } = useAuth();
  const [companyName, setCompanyName] = useState(profile?.companyName ?? "");
  const [leads, setLeads] = useState<SponsorLead[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingLeads, setLoadingLeads] = useState(true);

  const loadLeads = useCallback(async () => {
    setLoadingLeads(true);
    setError(null);
    try {
      const result = await getSponsorLeads();
      setCompanyName(result.company_name);
      setLeads(result.leads);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos cargar los contactos.");
    } finally {
      setLoadingLeads(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && profile?.role !== "sponsor") {
      router.replace("/(tabs)/profile");
      return;
    }
    if (!loading) {
      const timer = setTimeout(() => { void loadLeads(); }, 0);
      return () => clearTimeout(timer);
    }
  }, [loading, loadLeads, profile?.role, router]);

  if (loading || profile?.role !== "sponsor") {
    return <View style={styles.screen}><Text style={styles.status}>Comprobando permisos…</Text></View>;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>PATROCINADOR</Text>
          <Text style={styles.title}>{companyName}</Text>
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.scanButton, pressed && styles.pressed]} onPress={() => router.push("/scan")}>
        <ScanLine size={20} color={colors.textOnButton} />
        <Text style={styles.scanText}>Escanear asistentes</Text>
      </Pressable>

      <View style={styles.summary}>
        <Users size={20} color={colors.gold} />
        <Text style={styles.summaryText}>{leads.length} {leads.length === 1 ? "contacto capturado" : "contactos capturados"}</Text>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      {loadingLeads && <Text style={styles.status}>Cargando contactos…</Text>}
      {!loadingLeads && leads.length === 0 && !error && (
        <Text style={styles.empty}>Todavía no has escaneado asistentes.</Text>
      )}

      {leads.map((lead) => (
        <View key={lead.id} style={styles.leadCard}>
          <Text style={styles.leadName}>{lead.full_name}</Text>
          <Text style={styles.leadEmail}>{lead.email}</Text>
          <Text style={styles.leadDate}>{new Date(lead.scanned_at).toLocaleString("es-CO")}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, maxWidth: 560, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, backgroundColor: colors.surface },
  kicker: { color: colors.gold, fontSize: 11, letterSpacing: 1.5, fontWeight: "800" },
  title: { color: colors.text, fontSize: 24, fontWeight: "700", marginTop: 4 },
  scanButton: { height: 56, borderRadius: radius.md, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  scanText: { color: colors.textOnButton, fontSize: 15, fontWeight: "800" },
  summary: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.lg, marginBottom: spacing.sm },
  summaryText: { color: colors.text, fontSize: 14, fontWeight: "700" },
  status: { color: colors.textSecondary, padding: spacing.md },
  error: { color: colors.terracottaLight, backgroundColor: colors.peachSoft, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.sm },
  empty: { color: colors.textSecondary, textAlign: "center", paddingVertical: spacing.xl },
  leadCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  leadName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  leadEmail: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  leadDate: { color: colors.gold, fontSize: 11, marginTop: 8 },
  pressed: { opacity: 0.78 },
});
