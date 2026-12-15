import { colors, radius, spacing, typography } from "@/constants/theme";
import { getSponsorCompanies, type SponsorCompany } from "@/lib/attendeeApi";
import { useAuth } from "@/providers/AuthProvider";
import { Link, useRouter } from "expo-router";
import { ArrowLeft, Building2, LockKeyhole, Mail, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function SponsorRegisterScreen() {
  const router = useRouter();
  const { registerSponsor } = useAuth();
  const [companies, setCompanies] = useState<SponsorCompany[]>([]);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getSponsorCompanies()
        .then((items) => {
          if (active) {
            setCompanies(items);
            setCompanyId(items[0]?.id ?? "");
          }
        })
        .catch((err) => {
          if (active) setCompanyError(err instanceof Error ? err.message : "No pudimos cargar las empresas.");
        })
        .finally(() => {
          if (active) setCompanyLoading(false);
        });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmation || !companyId) {
      setError("Completa todos los campos y selecciona tu empresa.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const result = await registerSponsor(
        fullName.trim(),
        email.trim().toLowerCase(),
        password,
        companyId,
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.needsEmailConfirmation) {
        setMessage("Cuenta creada. Confirma tu correo electrónico y luego inicia sesión como patrocinador.");
        return;
      }
      router.replace("/(tabs)");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos crear tu cuenta.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable style={styles.back} onPress={() => router.back()}>
        <ArrowLeft size={22} color={colors.text} />
      </Pressable>

      <View style={styles.form}>
        <Text style={styles.eyebrow}>NUEVO PATROCINADOR</Text>
        <Text style={styles.title}>Crea tu cuenta</Text>
        <Text style={styles.subtitle}>Regístrate para escanear credenciales y consultar los contactos que captures desde tu cuenta.</Text>

        {error && <Text style={styles.error}>{error}</Text>}
        {message && <Text style={styles.message}>{message}</Text>}
        {companyError && <Text style={styles.error}>{companyError}</Text>}

        <View style={styles.field}>
          <UserRound size={18} color={colors.textSecondary} />
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Nombre completo"
            placeholderTextColor="#806F63"
            autoComplete="name"
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <Mail size={18} color={colors.textSecondary} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Correo electrónico"
            placeholderTextColor="#806F63"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={styles.input}
          />
        </View>

        <Text style={styles.label}>Empresa patrocinadora</Text>
        {companyLoading && <Text style={styles.help}>Cargando empresas...</Text>}
        {!companyLoading && companies.length === 0 && !companyError && (
          <Text style={styles.help}>No hay empresas disponibles. Contacta al organizador para que registre tu empresa.</Text>
        )}
        <View style={styles.companyList}>
          {companies.map((company) => (
            <Pressable
              key={company.id}
              style={[styles.companyChip, companyId === company.id && styles.companyChipActive]}
              onPress={() => setCompanyId(company.id)}
            >
              <Building2 size={15} color={companyId === company.id ? colors.terracottaLight : colors.textSecondary} />
              <Text style={[styles.companyChipText, companyId === company.id && styles.companyChipTextActive]}>
                {company.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.field}>
          <LockKeyhole size={18} color={colors.textSecondary} />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Contraseña (mín. 8 caracteres)"
            placeholderTextColor="#806F63"
            secureTextEntry
            autoComplete="new-password"
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <LockKeyhole size={18} color={colors.textSecondary} />
          <TextInput
            value={confirmation}
            onChangeText={setConfirmation}
            placeholder="Confirmar contraseña"
            placeholderTextColor="#806F63"
            secureTextEntry
            autoComplete="new-password"
            style={styles.input}
          />
        </View>

        <Text style={styles.help}>
          El registro directo permite crear cuentas para las empresas disponibles en la lista. Usa tu correo corporativo.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed, (submitting || companyLoading || companies.length === 0) && styles.disabled]}
          onPress={handleRegister}
          disabled={submitting || companyLoading || companies.length === 0}
        >
          <Text style={styles.buttonText}>{submitting ? "Creando cuenta..." : "Crear cuenta"}</Text>
        </Pressable>

        <Text style={styles.footer}>
          ¿Ya tienes cuenta? <Link href="/sponsor-login" style={styles.link}>Inicia sesión</Link>
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.lg, paddingBottom: spacing.xxl },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, backgroundColor: colors.surface },
  form: { flex: 1, justifyContent: "center", maxWidth: 520, width: "100%", alignSelf: "center", paddingVertical: spacing.xxl },
  eyebrow: { color: colors.gold, fontSize: typography.label, fontWeight: "800", letterSpacing: 1.5, marginBottom: spacing.sm },
  title: { color: colors.text, fontSize: typography.title, fontWeight: "700" },
  subtitle: { color: colors.textSecondary, fontSize: typography.body, lineHeight: 23, marginTop: 10, marginBottom: spacing.xl },
  field: { height: 56, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, gap: 10, marginBottom: spacing.sm },
  input: { flex: 1, color: colors.text, fontSize: typography.body },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: "700", marginTop: spacing.sm, marginBottom: 8 },
  companyList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: spacing.md },
  companyChip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 9 },
  companyChipActive: { backgroundColor: colors.peachSoft, borderColor: colors.terracottaLight },
  companyChipText: { color: colors.textSecondary, fontSize: 12 },
  companyChipTextActive: { color: colors.terracottaLight, fontWeight: "800" },
  help: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginBottom: spacing.sm },
  button: { height: 56, borderRadius: radius.md, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", marginTop: spacing.lg },
  buttonText: { color: colors.textOnButton, fontSize: typography.body, fontWeight: "800" },
  error: { color: colors.terracottaLight, backgroundColor: colors.peachSoft, borderRadius: radius.sm, padding: spacing.sm, lineHeight: 18, marginBottom: spacing.md },
  message: { color: colors.success, backgroundColor: colors.surface, borderRadius: radius.sm, padding: spacing.sm, lineHeight: 18, marginBottom: spacing.md },
  footer: { color: colors.textSecondary, textAlign: "center", marginTop: spacing.xl, fontSize: 13 },
  link: { color: colors.terracottaLight, fontWeight: "800" },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.6 },
});
