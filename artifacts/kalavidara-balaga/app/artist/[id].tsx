import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ART_FORM_COLORS: Record<string, string> = {
  Yakshagana: "#C84B31",
  Bharatanatyam: "#E8A838",
  Kathakali: "#2D6A4F",
  Kuchipudi: "#1B3A6B",
  Madhubani: "#9B2D8E",
  Warli: "#8B5E3C",
  Tanjore: "#D4A017",
  Pattachitra: "#C0392B",
  Gond: "#27AE60",
  Kolam: "#2980B9",
  "Folk Music": "#E74C3C",
  "Puppet Theatre": "#8E44AD",
};

export default function ArtistDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { artists, addBooking } = useApp();
  const [showBooking, setShowBooking] = useState(false);
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [message, setMessage] = useState("");

  const artist = artists.find((a) => a.id === id);
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!artist) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Artist not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const initials = artist.name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
  const primaryColor = ART_FORM_COLORS[artist.artForms[0]] ?? colors.primary;

  const handleBook = () => {
    if (!eventType.trim() || !eventDate.trim()) {
      Alert.alert("Missing info", "Please fill in event type and date.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addBooking({
      id: Date.now().toString(),
      artistId: artist.id,
      artistName: artist.name,
      eventDate: eventDate.trim(),
      eventType: eventType.trim(),
      message: message.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    setShowBooking(false);
    setEventType("");
    setEventDate("");
    setMessage("");
    Alert.alert("Request Sent!", `Your booking request to ${artist.name} has been submitted.`);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 100 }]}>
          <View style={[styles.hero, { backgroundColor: primaryColor }]}>
            <Pressable style={styles.backBtn} onPress={() => router.back()}>
              <Feather name="arrow-left" size={22} color="#fff" />
            </Pressable>
            <View style={styles.heroAvatar}>
              <Text style={styles.heroAvatarText}>{initials}</Text>
            </View>
            <Text style={styles.heroName}>{artist.name}</Text>
            <Text style={styles.heroLocation}>
              <Feather name="map-pin" size={12} color="rgba(255,255,255,0.8)" /> {artist.hometown}
            </Text>
            <View style={styles.heroBadges}>
              {artist.artForms.map((af) => (
                <View key={af} style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>{af}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.stats}>
            <View style={[styles.statItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="star" size={16} color="#D4A017" />
              <Text style={[styles.statVal, { color: colors.foreground }]}>{artist.rating.toFixed(1)}</Text>
              <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>{artist.reviewCount} reviews</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="clock" size={16} color={colors.accent} />
              <Text style={[styles.statVal, { color: colors.foreground }]}>{artist.yearsExperience}</Text>
              <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>years exp.</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statusDot, { backgroundColor: artist.isAvailable ? "#27AE60" : "#E53935" }]} />
              <Text style={[styles.statVal, { color: colors.foreground }]}>
                {artist.isAvailable ? "Open" : "Busy"}
              </Text>
              <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>availability</Text>
            </View>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About</Text>
            <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{artist.bio}</Text>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Specialties</Text>
            <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{artist.specialties}</Text>
          </View>

          {showBooking && (
            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Booking Request</Text>
              <View style={[styles.inputGroup, { borderColor: colors.border, backgroundColor: colors.background }]}>
                <TextInput
                  style={[styles.textField, { color: colors.foreground }]}
                  placeholder="Event type (e.g. Wedding, Festival)"
                  placeholderTextColor={colors.mutedForeground}
                  value={eventType}
                  onChangeText={setEventType}
                />
              </View>
              <View style={[styles.inputGroup, { borderColor: colors.border, backgroundColor: colors.background, marginTop: 10 }]}>
                <TextInput
                  style={[styles.textField, { color: colors.foreground }]}
                  placeholder="Event date (e.g. Dec 25, 2025)"
                  placeholderTextColor={colors.mutedForeground}
                  value={eventDate}
                  onChangeText={setEventDate}
                />
              </View>
              <View style={[styles.inputGroup, { borderColor: colors.border, backgroundColor: colors.background, marginTop: 10 }]}>
                <TextInput
                  style={[styles.textField, { color: colors.foreground, minHeight: 80 }]}
                  placeholder="Message to the artist (optional)"
                  placeholderTextColor={colors.mutedForeground}
                  value={message}
                  onChangeText={setMessage}
                  multiline
                />
              </View>
              <View style={styles.bookingActions}>
                <Pressable
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                  onPress={() => setShowBooking(false)}
                >
                  <Text style={[styles.cancelBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.submitBtn, { backgroundColor: primaryColor }]}
                  onPress={handleBook}
                >
                  <Text style={styles.submitBtnText}>Send Request</Text>
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>

        {!showBooking && (
          <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: bottomPad + 16 }]}>
            <Pressable
              style={[styles.contactBtn, { borderColor: colors.border }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert("Contact", artist.contact);
              }}
            >
              <Feather name="mail" size={16} color={colors.foreground} />
              <Text style={[styles.contactBtnText, { color: colors.foreground }]}>Contact</Text>
            </Pressable>
            <Pressable
              style={[styles.bookBtn, { backgroundColor: artist.isAvailable ? primaryColor : colors.muted }]}
              onPress={() => {
                if (!artist.isAvailable) {
                  Alert.alert("Not Available", "This artist is currently not available for bookings.");
                  return;
                }
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowBooking(true);
              }}
              disabled={!artist.isAvailable}
            >
              <Feather name="calendar" size={16} color="#fff" />
              <Text style={styles.bookBtnText}>Book Artist</Text>
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {},
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 17, fontWeight: "600" },
  backLink: { fontSize: 14, fontWeight: "600" },
  hero: {
    paddingTop: 60,
    paddingBottom: 28,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  backBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroAvatarText: { color: "#fff", fontSize: 28, fontWeight: "800" },
  heroName: { color: "#fff", fontSize: 22, fontWeight: "800", textAlign: "center" },
  heroLocation: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 4 },
  heroBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
  },
  heroBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  heroBadgeText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  stats: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  statVal: { fontSize: 18, fontWeight: "800" },
  statLbl: { fontSize: 11, textAlign: "center" },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  section: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 8 },
  bioText: { fontSize: 14, lineHeight: 21 },
  inputGroup: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  textField: {
    fontSize: 14,
    paddingVertical: 8,
  },
  bookingActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelBtnText: { fontSize: 14, fontWeight: "600" },
  submitBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  submitBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  footer: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  contactBtnText: { fontSize: 14, fontWeight: "600" },
  bookBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  bookBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
});
