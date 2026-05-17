import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ArtForm, type Artist, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ART_FORMS: ArtForm[] = [
  "Yakshagana", "Bharatanatyam", "Kathakali", "Kuchipudi", "Madhubani",
  "Warli", "Tanjore", "Pattachitra", "Gond", "Kolam", "Folk Music", "Puppet Theatre",
];

export default function CreateProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myProfile, setMyProfile, addArtist } = useApp();

  const [name, setName] = useState(myProfile?.name ?? "");
  const [hometown, setHometown] = useState(myProfile?.hometown ?? "");
  const [years, setYears] = useState(myProfile?.yearsExperience?.toString() ?? "");
  const [specialties, setSpecialties] = useState(myProfile?.specialties ?? "");
  const [contact, setContact] = useState(myProfile?.contact ?? "");
  const [bio, setBio] = useState(myProfile?.bio ?? "");
  const [selectedForms, setSelectedForms] = useState<ArtForm[]>(myProfile?.artForms ?? []);
  const [isAvailable, setIsAvailable] = useState(myProfile?.isAvailable ?? true);

  const toggleForm = (form: ArtForm) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedForms((prev) =>
      prev.includes(form) ? prev.filter((f) => f !== form) : [...prev, form]
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter your name.");
      return;
    }
    if (selectedForms.length === 0) {
      Alert.alert("Required", "Please select at least one art form.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const profile: Artist = {
      id: myProfile?.id ?? `user_${Date.now()}`,
      name: name.trim(),
      artForms: selectedForms,
      bio: bio.trim() || "Folk artist passionate about preserving and sharing traditional art forms.",
      hometown: hometown.trim() || "India",
      yearsExperience: parseInt(years) || 1,
      rating: myProfile?.rating ?? 4.5,
      reviewCount: myProfile?.reviewCount ?? 0,
      isAvailable,
      specialties: specialties.trim() || selectedForms.join(", "),
      contact: contact.trim() || "",
      featured: false,
    };

    setMyProfile(profile);
    if (!myProfile) {
      addArtist(profile);
    }

    Alert.alert("Profile Saved!", "Your artist profile has been created.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {myProfile ? "Edit Profile" : "Create Profile"}
        </Text>
        <Pressable onPress={handleSave}>
          <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Field label="Full Name" required>
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border }]}
            placeholder="Your full name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
          />
        </Field>

        <Text style={[styles.label, { color: colors.foreground }]}>Art Forms <Text style={{ color: colors.destructive }}>*</Text></Text>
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

        <Field label="Hometown">
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border }]}
            placeholder="e.g. Udupi, Karnataka"
            placeholderTextColor={colors.mutedForeground}
            value={hometown}
            onChangeText={setHometown}
          />
        </Field>

        <Field label="Years of Experience">
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border }]}
            placeholder="e.g. 10"
            placeholderTextColor={colors.mutedForeground}
            value={years}
            onChangeText={setYears}
            keyboardType="number-pad"
          />
        </Field>

        <Field label="Specialties">
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border, minHeight: 70 }]}
            placeholder="Describe your specialties and expertise"
            placeholderTextColor={colors.mutedForeground}
            value={specialties}
            onChangeText={setSpecialties}
            multiline
          />
        </Field>

        <Field label="Contact Email">
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border }]}
            placeholder="your@email.com"
            placeholderTextColor={colors.mutedForeground}
            value={contact}
            onChangeText={setContact}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Field>

        <Field label="Bio">
          <TextInput
            style={[styles.textField, { color: colors.foreground, backgroundColor: colors.muted, borderColor: colors.border, minHeight: 100 }]}
            placeholder="Tell your story... (or use AI Bio Generator)"
            placeholderTextColor={colors.mutedForeground}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        </Field>

        <View style={[styles.availRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View>
            <Text style={[styles.availTitle, { color: colors.foreground }]}>Available for Booking</Text>
            <Text style={[styles.availSubtitle, { color: colors.mutedForeground }]}>
              Artists can receive booking requests
            </Text>
          </View>
          <Pressable
            style={[styles.toggle, { backgroundColor: isAvailable ? colors.accent : colors.muted }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setIsAvailable(!isAvailable);
            }}
          >
            <View style={[styles.toggleDot, { transform: [{ translateX: isAvailable ? 20 : 2 }] }]} />
          </Pressable>
        </View>

        <Pressable
          style={[styles.aiBtn, { borderColor: colors.border }]}
          onPress={() => router.push("/generate-bio")}
        >
          <Feather name="cpu" size={14} color={colors.primary} />
          <Text style={[styles.aiBtnText, { color: colors.primary }]}>Generate Bio with AI</Text>
        </Pressable>

        <Pressable
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>{myProfile ? "Update Profile" : "Create Profile"}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.label, { color: colors.foreground }]}>
        {label} {required && <Text style={{ color: colors.destructive }}>*</Text>}
      </Text>
      {children}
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
  saveText: { fontSize: 15, fontWeight: "700" },
  content: { padding: 16 },
  label: { fontSize: 13, fontWeight: "700", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  textField: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  artForms: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  formChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  formChipText: { fontSize: 12, fontWeight: "600" },
  availRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  availTitle: { fontSize: 14, fontWeight: "600" },
  availSubtitle: { fontSize: 12, marginTop: 2 },
  toggle: {
    width: 46,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
  },
  toggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  aiBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  aiBtnText: { fontSize: 14, fontWeight: "600" },
  saveBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
