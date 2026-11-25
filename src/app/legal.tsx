import { colors, radius, spacing } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { ArrowLeft, LockKeyhole } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type LegalSection = 'terms' | 'privacy';

export default function LegalScreen() {
  const router = useRouter();
  const [section, setSection] = useState<LegalSection>('terms');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <ArrowLeft size={22} color={colors.text} />
      </Pressable>
      <View style={styles.icon}>
        <LockKeyhole size={24} color={colors.gold} />
      </View>
      <Text style={styles.kicker}>INFORMACIÓN LEGAL</Text>
      <Text style={styles.title}>{section === 'terms' ? 'Términos y condiciones' : 'Política de privacidad'}</Text>

      <View style={styles.tabs}>
        <Pressable style={[styles.tab, section === 'terms' && styles.tabActive]} onPress={() => setSection('terms')}>
          <Text style={[styles.tabText, section === 'terms' && styles.tabTextActive]}>Términos</Text>
        </Pressable>
        <Pressable style={[styles.tab, section === 'privacy' && styles.tabActive]} onPress={() => setSection('privacy')}>
          <Text style={[styles.tabText, section === 'privacy' && styles.tabTextActive]}>Privacidad</Text>
        </Pressable>
      </View>

      {section === 'terms' ? <Terms /> : <Privacy />}
    </ScrollView>
  );
}

function Terms() {
  return (
    <View style={styles.document}>
      <Text style={styles.updated}>Vigentes desde el 18 de noviembre de 2026</Text>
      <Text style={styles.paragraph}>Los presentes términos regulan el acceso y uso de la aplicación del Congreso Veterinario Felino, administrada por Instituto Veterinario de Educación Continua - IVEC, de acuerdo con las políticas aplicables en Colombia.</Text>
      <Text style={styles.heading}>1. Finalidad de la aplicación</Text>
      <Text style={styles.paragraph}>La app permite consultar el programa académico, conocer a los ponentes, gestionar la inscripción, presentar una credencial QR y acceder a servicios asociados al congreso.</Text>
      <Text style={styles.heading}>2. Cuenta del usuario</Text>
      <Text style={styles.paragraph}>El usuario será responsable de mantener la confidencialidad de sus datos de acceso y de proporcionar información veraz. IVEC podrá solicitar corrección o deshabilitar cuentas cuando exista uso indebido.</Text>
      <Text style={styles.heading}>3. Credencial y asistencia</Text>
      <Text style={styles.paragraph}>El código QR identifica al usuario registrado. Su uso indebido, reproducción fraudulenta o intento de suplantación podrá originar la cancelación del acceso sin perjuicio de las acciones legales aplicables.</Text>
      <Text style={styles.heading}>4. Contenido académico</Text>
      <Text style={styles.paragraph}>Los contenidos del congreso tienen fines educativos. No reemplazan la consulta, el criterio ni la responsabilidad profesional del médico veterinario.</Text>
      <Text style={styles.heading}>5. Uso permitido</Text>
      <Text style={styles.paragraph}>Está prohibido interferir con la seguridad de la app, acceder sin autorización a datos, extraer información masivamente o emplear el sistema para fines diferentes a la organización y participación en el evento.</Text>
      <Text style={styles.heading}>6. Cambios y contacto</Text>
      <Text style={styles.paragraph}>IVEC podrá modificar estos términos cuando sea necesario. Las consultas pueden enviarse a congresodegatos@gmail.com.</Text>
    </View>
  );
}

function Privacy() {
  return (
    <View style={styles.document}>
      <Text style={styles.updated}>Vigentes desde el 18 de noviembre de 2026</Text>
      <Text style={styles.paragraph}>Instituto Veterinario de Educación Continua - IVEC, responsable del tratamiento de los datos personales recolectados a través de esta aplicación, trata la información conforme a la Ley 1581 de 2012 y demás normas aplicables en Colombia.</Text>
      <Text style={styles.heading}>Datos recolectados</Text>
      <Text style={styles.paragraph}>Recopilamos nombre, correo electrónico, contraseña cifrada por el proveedor de autenticación, credencial QR, información de asistencia, sala visitada, empresa relacionada y preferencias de agenda.</Text>
      <Text style={styles.heading}>Finalidades</Text>
      <Text style={styles.paragraph}>Los datos se usan para crear y mantener la cuenta, identificar al asistente, generar la credencial, controlar el acceso, registrar asistencia, enviar comunicaciones del congreso y mejorar la organización del evento.</Text>
      <Text style={styles.heading}>Base y conservación</Text>
      <Text style={styles.paragraph}>El tratamiento se realiza para ejecutar la relación de inscripción y cumplir finalidades legítimas del evento. Los datos se conservarán únicamente mientras sean necesarios para esas finalidades o las obligaciones aplicables.</Text>
      <Text style={styles.heading}>Derechos del titular</Text>
      <Text style={styles.paragraph}>Puedes conocer, actualizar, rectificar o solicitar la eliminación de tus datos, así como conocer su uso y finalidad, enviando una solicitud a congresodegatos@gmail.com.</Text>
      <Text style={styles.heading}>Seguridad y terceros</Text>
      <Text style={styles.paragraph}>Los datos se almacenan en la infraestructura de Supabase. Podemos utilizar proveedores técnicos necesarios para autenticación, correo y alojamiento, bajo obligaciones de seguridad y confidencialidad.</Text>
      <Text style={styles.heading}>Contacto</Text>
      <Text style={styles.paragraph}>Para consultas sobre privacidad escribe a congresodegatos@gmail.com.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, maxWidth: 680, width: '100%', alignSelf: 'center' },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  icon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  kicker: { color: colors.gold, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: 5 },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, padding: 4, marginTop: spacing.lg, marginBottom: spacing.lg },
  tab: { flex: 1, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.terracotta },
  tabText: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: colors.textOnButton },
  document: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg },
  updated: { color: colors.gold, fontSize: 11, fontWeight: '700', marginBottom: spacing.md },
  heading: { color: colors.cream, fontSize: 15, fontWeight: '800', marginTop: spacing.md, marginBottom: 6 },
  paragraph: { color: colors.textSecondary, fontSize: 13, lineHeight: 21 },
});
