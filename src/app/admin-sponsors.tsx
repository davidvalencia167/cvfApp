import { colors, radius, spacing } from "@/constants/theme";
import {
  createSponsorCompany,
  createSponsorUser,
  getSponsorAdminData,
  type SponsorCompany,
  type SponsorUser,
} from "@/lib/attendeeApi";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "expo-router";
import { ArrowLeft, Building2, UserPlus } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function AdminSponsorsScreen() {
  const router = useRouter();
  const { profile, loading } = useAuth();
  const [companies, setCompanies] = useState<SponsorCompany[]>([]);
  const [sponsors, setSponsors] = useState<SponsorUser[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await getSponsorAdminData();
      setCompanies(data.companies);
      setSponsors(data.sponsors);
      if (!companyId && data.companies[0]) setCompanyId(data.companies[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos cargar los patrocinadores.");
    }
  }, [companyId]);

  useEffect(() => {
    if (!loading && profile?.role !== "admin") {
      router.replace("/(tabs)/profile");
      return;
    }
    if (!loading) {
      const timer = setTimeout(() => { void load(); }, 0);
      return () => clearTimeout(timer);
    }
  }, [loading, load, profile?.role, router]);

  const addCompany = async () => {
    if (!companyName.trim()) {
      setError("Escribe el nombre de la empresa.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await createSponsorCompany(companyName.trim());
      setCompanyName("");
      setMessage("Empresa creada.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos crear la empresa.");
    } finally {
      setSubmitting(false);
    }
  };

  const addSponsor = async () => {
    if (!fullName.trim() || !email.trim() || !password || !companyId) {
      setError("Completa todos los datos y selecciona una empresa.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await createSponsorUser(fullName.trim(), email.trim().toLowerCase(), password, companyId);
      setFullName("");
      setEmail("");
      setPassword("");
      setMessage("Usuario patrocinador creado.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos crear el usuario.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || profile?.role !== "admin") {
    return <View style={styles.screen}><Text style={styles.status}>Comprobando permisos…</Text></View>;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>ADMINISTRACIÓN</Text>
          <Text style={styles.title}>Patrocinadores</Text>
        </View>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      {message && <Text style={styles.message}>{message}</Text>}

      <Text style={styles.sectionTitle}>Nueva empresa</Text>
      <View style={styles.form}>
        <TextInput value={companyName} onChangeText={setCompanyName} placeholder="Nombre de la empresa" placeholderTextColor="#806F63" style={styles.input} />
        <Pressable style={styles.button} onPress={addCompany} disabled={submitting}>
          <Building2 size={18} color={colors.textOnButton} />
          <Text style={styles.buttonText}>Crear empresa</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Nuevo usuario</Text>
      <View style={styles.form}>
        <TextInput value={fullName} onChangeText={setFullName} placeholder="Nombre completo" placeholderTextColor="#806F63" style={styles.input} />
        <TextInput value={email} onChangeText={setEmail} placeholder="Correo electrónico" placeholderTextColor="#806F63" autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        <TextInput value={password} onChangeText={setPassword} placeholder="Contraseña temporal" placeholderTextColor="#806F63" secureTextEntry style={styles.input} />
        <Text style={styles.label}>Empresa</Text>
        <View style={styles.companyList}>
          {companies.map((company) => (
            <Pressable key={company.id} style={[styles.companyChip, companyId === company.id && styles.companyChipActive]} onPress={() => setCompanyId(company.id)}>
              <Text style={[styles.companyChipText, companyId === company.id && styles.companyChipTextActive]}>{company.name}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.button} onPress={addSponsor} disabled={submitting}>
          <UserPlus size={18} color={colors.textOnButton} />
          <Text style={styles.buttonText}>Crear usuario</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Usuarios existentes</Text>
      {sponsors.map((sponsor) => (
        <View key={sponsor.id} style={styles.userCard}>
          <Text style={styles.userName}>{sponsor.full_name}</Text>
          <Text style={styles.userEmail}>{sponsor.email}</Text>
          <Text style={styles.userCompany}>{sponsor.company_name ?? "Sin empresa"}</Text>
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
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "700", marginTop: spacing.lg, marginBottom: spacing.sm },
  form: { gap: spacing.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md },
  input: { height: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.background, color: colors.text, paddingHorizontal: spacing.md },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: "700", marginTop: 4 },
  companyList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  companyChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  companyChipActive: { backgroundColor: colors.peachSoft, borderColor: colors.terracottaLight },
  companyChipText: { color: colors.textSecondary, fontSize: 12 },
  companyChipTextActive: { color: colors.terracottaLight, fontWeight: "800" },
  button: { height: 52, borderRadius: radius.md, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 },
  buttonText: { color: colors.textOnButton, fontSize: 14, fontWeight: "800" },
  error: { color: colors.terracottaLight, backgroundColor: colors.peachSoft, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.sm },
  message: { color: colors.success, backgroundColor: colors.surface, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.sm },
  status: { color: colors.textSecondary, padding: spacing.md },
  userCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  userName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  userEmail: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  userCompany: { color: colors.gold, fontSize: 11, marginTop: 8, fontWeight: "700" },
});
