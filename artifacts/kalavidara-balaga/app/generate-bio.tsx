import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ArtForm, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const BASE_URL = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

const ART_FORMS: ArtForm[] = [
  "Yakshagana", "Bharatanatyam", "Kathakali", "Kuchipudi", "Madhubani",
  "Warli", "Tanjore", "Pattachitra", "Gond", "Kolam", "Folk Music", "Puppet Theatre",
];

export default function GenerateBioScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myProfile, updateArtist } = useApp();
  const [selectedForms, setSelectedForms] = useState<ArtForm[]>(myProfile?.artForms ?? []);
  const [specialties, setSpecialties] = useState(myProfile?.specialties ?? "");
  const [hometown, setHometown] = useState(myProfile?.hometown ?? "");
  const [years, setYears] = useState(myProfile?.yearsExperience?.toString() ?? "");
  const [generatedBio, setGeneratedBio] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const toggleForm = (form: ArtForm) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedForms((prev) =>
      prev.includes(form) ? prev.filter((f) => f !== form) : [...prev, form]
    );
  };

  const handleGenerate = async () => {
    if (!myProfile) {
      Alert.alert("No Profile", "Please create your artist profile first.");
      return;
    }
    if (selectedForms.length === 0) {
      Alert.alert("Select Art Forms", "Please select at least one art form.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    setGeneratedBio("");

    try {
      const response = await fetch(`${BASE_URL}/api/ai/generate-bio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artistName: myProfile.name,
          artForms: selectedForms,
          yearsExperience: parseInt(years) || myProfile.yearsExperience,
          hometown: hometown || myProfile.hometown,
          specialties: specialties || myProfile.specialties,
        }),
      });

      if (!response.ok) throw new Error("Generation failed");
      const data = await response.json() as { bio: string };
      setGeneratedBio(data.bio);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert("Error", "Could not generate bio. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!myProfile || !generatedBio) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateArtist({ ...myProfile, bio: generatedBio, artForms: selectedForms });
    Alert.alert("Applied!", "Your AI-generated bio has been saved to your profile.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>AI Bio Generator</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.aiCard, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}30` }]}>
          <Feather name="cpu" size={20} color={colors.primary} />
          <Text style={[styles.aiCardText, { color: colors.primary }]}>
            Kalai AI will craft a professional bio highlighting your folk art journey
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.foreground }]}>Art Forms</Text>
        <View style={styles.artForms}>
          {ART_FORMS.map((form) => (
            <Pressable
              key={form}
              style={[
                styles.formChip,
                {
                  backgroundColor: selectedForms.includes(form) ? colors.primary : colors.muted,
                  borderColor: selectedForms.includes(form) ? colors.primary : colors.border,
                },
              ]}
              onPress={() => toggleForm(form)}
            >
              <Text style={[styles.formChipText, { color: selectedForms.includes(form) ? "#fff" : colors.mutedForeground }]}>
                {form}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.foreground }]}>Hometown</Text>
        <View style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <TextInput
            style={[styles.inputText, { color: colors.foreground }]}
            placeholder="e.g. Udupi, Karnataka"
            placeholderTextColor={colors.mutedForeground}
            value={hometown}
            onChangeText={setHometown}
          />
        </View>

        <Text style={[styles.label, { color: colors.foreground }]}>Years of Experience</Text>
        <View style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <TextInput
            style={[styles.inputText, { color: colors.foreground }]}
            placeholder="e.g. 15"
            placeholderTextColor={colors.mutedForeground}
            value={years}
            onChangeText={setYears}
            keyboardType="number-pad"
          />
        </View>

        <Text style={[styles.label, { color: colors.foreground }]}>Specialties</Text>
        <View style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, minHeight: 80 }]}>
          <TextInput
            style={[styles.inputText, { color: colors.foreground }]}
            placeholder="e.g. Traditional male roles, fight sequences, vocal performance"
            placeholderTextColor={colors.mutedForeground}
            value={specialties}
            onChangeText={setSpecialties}
            multiline
          />
        </View>

        <Pressable
          style={[styles.generateBtn, { backgroundColor: isLoading ? colors.muted : colors.primary }]}
          onPress={handleGenerate}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Feather name="zap" size={16} color="#fff" />
              <Text style={styles.generateBtnText}>Generate Bio</Text>
            </>
          )}
        </Pressable>

        {generatedBio ? (
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.resultHeader}>
              <Text style={[styles.resultTitle, { color: colors.foreground }]}>Generated Bio</Text>
              <Feather name="check-circle" size={18} color="#27AE60" />
            </View>
            <Text style={[styles.resultText, { color: colors.foreground }]}>{generatedBio}</Text>
            <View style={styles.resultActions}>
              <Pressable
                style={[styles.regenerateBtn, { borderColor: colors.border }]}
                onPress={handleGenerate}
              >
                <Feather name="refresh-ccw" size={14} color={colors.mutedForeground} />
                <Text style={[styles.regenerateBtnText, { color: colors.mutedForeground }]}>Regenerate</Text>
              </Pressable>
              <Pressable
                style={[styles.applyBtn, { backgroundColor: colors.accent }]}
                onPress={handleApply}
              >
                <Feather name="check" size={14} color="#fff" />
                <Text style={styles.applyBtnText}>Apply to Profile</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  content: { padding: 16 },
  aiCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  aiCardText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: "500" },
  label: { fontSize: 14, fontWeight: "700", marginBottom: 8, marginTop: 4 },
  artForms: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  formChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  formChipText: { fontSize: 12, fontWeight: "600" },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    justifyContent: "center",
  },
  inputText: { fontSize: 14 },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  generateBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  resultCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  resultTitle: { fontSize: 15, fontWeight: "700" },
  resultText: { fontSize: 14, lineHeight: 22, marginBottom: 16 },
  resultActions: { flexDirection: "row", gap: 10 },
  regenerateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  regenerateBtnText: { fontSize: 13, fontWeight: "600" },
  applyBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  applyBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },
});
