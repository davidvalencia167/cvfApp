import { congressSpeakers, CongressSpeaker } from '@/constants/congress';
import { colors, radius, spacing } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SpeakersScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<CongressSpeaker | null>(null);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <ArrowLeft size={22} color={colors.text} />
      </Pressable>

      <Text style={styles.kicker}>CUERPO ACADÉMICO</Text>
      <Text style={styles.title}>Ponentes</Text>
      <Text style={styles.subtitle}>Conoce a los especialistas que compartirán su experiencia durante el congreso.</Text>

      {selected && (
        <View style={styles.featured}>
          <Image
            source={selected.image}
            style={styles.featuredImage}
            resizeMode="cover"
          />
          <View style={styles.featuredCopy}>
            <Text style={styles.featuredName}>{selected.name}</Text>
            <Text style={styles.featuredRole}>{selected.role}</Text>
            <View style={styles.country}>
              <MapPin size={13} color={colors.gold} />
              <Text style={styles.countryText}>{selected.country}</Text>
            </View>
            <Text style={styles.bio}>{selected.bio}</Text>
            <View style={styles.topics}>
              {selected.topics.map((topic) => (
                <View key={topic} style={styles.topic}>
                  <Text style={styles.topicText}>{topic}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      <View style={styles.grid}>
        {congressSpeakers.map((speaker) => (
          <Pressable
            key={speaker.id}
            style={({ pressed }) => [styles.card, selected?.id === speaker.id && styles.cardSelected, pressed && styles.pressed]}
            onPress={() => setSelected(speaker)}
          >
            <Image
              source={speaker.image}
              style={styles.photo}
              resizeMode="cover"
            />
            <View style={styles.cardCopy}>
              <Text style={styles.cardName} numberOfLines={2}>{speaker.name}</Text>
              <Text style={styles.cardCountry}>{speaker.country}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, maxWidth: 700, width: '100%', alignSelf: 'center' },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  kicker: { color: colors.gold, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  title: { color: colors.text, fontSize: 30, fontWeight: '700', marginTop: 5 },
  subtitle: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: spacing.lg },
  featured: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.lg },
  featuredImage: { width: '100%', height: 260, backgroundColor: colors.muted },
  featuredCopy: { padding: spacing.lg },
  featuredName: { color: colors.text, fontSize: 21, fontWeight: '800' },
  featuredRole: { color: colors.terracottaLight, fontSize: 13, marginTop: 4 },
  country: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  countryText: { color: colors.gold, fontSize: 12, fontWeight: '700' },
  bio: { color: colors.textSecondary, fontSize: 13, lineHeight: 21, marginTop: spacing.md },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: spacing.md },
  topic: { backgroundColor: colors.peachSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 7 },
  topicText: { color: colors.terracottaLight, fontSize: 10, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: { width: '48%', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  cardSelected: { borderColor: colors.gold },
  photo: { width: '100%', height: 150, backgroundColor: colors.muted },
  cardCopy: { minHeight: 68, padding: spacing.sm, justifyContent: 'center' },
  cardName: { color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  cardCountry: { color: colors.textSecondary, fontSize: 11, marginTop: 4 },
  pressed: { opacity: 0.78 },
});
