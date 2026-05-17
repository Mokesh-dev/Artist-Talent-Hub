import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myProfile, bookings } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const pendingBookings = bookings.filter((b) => b.status === "pending");

  if (!myProfile) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>My Profile</Text>
        </View>
        <View style={styles.emptyProfile}>
          <View style={[styles.emptyAvatar, { backgroundColor: colors.muted }]}>
            <Feather name="user" size={40} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Create Your Artist Profile
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Join Kalavidara-Balaga and showcase your folk art talents to the world
          </Text>
          <Pressable
            style={[styles.createBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/create-profile");
            }}
          >
            <Feather name="plus" size={16} color="#fff" />
            <Text style={styles.createBtnText}>Create Profile</Text>
          </Pressable>
          <Pressable
            style={[styles.learnBtn, { borderColor: colors.border }]}
            onPress={() => router.push("/ai-assistant")}
          >
            <Feather name="cpu" size={14} color={colors.primary} />
            <Text style={[styles.learnBtnText, { color: colors.primary }]}>
              Ask Kalai AI for guidance
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const initials = myProfile.name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.profileHero, { backgroundColor: colors.primary, paddingTop: topPad + 20 }]}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{initials}</Text>
          </View>
          <Text style={styles.profileName}>{myProfile.name}</Text>
          <Text style={styles.profileLocation}>
            <Feather name="map-pin" size={12} color="rgba(255,255,255,0.8)" />{" "}
            {myProfile.hometown}
          </Text>
          <View style={styles.artFormsList}>
            {myProfile.artForms.map((af) => (
              <View key={af} style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{af}</Text>
              </View>
            ))}
          </View>
          <Pressable
            style={styles.editBtn}
            onPress={() => router.push("/create-profile")}
          >
            <Feather name="edit-2" size={14} color={colors.primary} />
            <Text style={[styles.editBtnText, { color: colors.primary }]}>Edit</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{myProfile.yearsExperience}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Years</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{myProfile.rating.toFixed(1)}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Rating</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: pendingBookings.length > 0 ? "#E8A838" : colors.primary }]}>
              {pendingBookings.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Requests</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About</Text>
          <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{myProfile.bio}</Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Specialties</Text>
          <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{myProfile.specialties}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/generate-bio")}
          >
            <Feather name="cpu" size={16} color="#fff" />
            <Text style={styles.actionBtnText}>Generate AI Bio</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, { backgroundColor: colors.accent }]}
            onPress={() => router.push("/add-artwork")}
          >
            <Feather name="image" size={16} color="#fff" />
            <Text style={styles.actionBtnText}>Add Artwork</Text>
          </Pressable>
        </View>

        {bookings.length > 0 && (
          <View style={styles.bookingsSection}>
            <Text style={[styles.sectionTitle2, { color: colors.foreground }]}>Booking Requests</Text>
            {bookings.map((b) => (
              <View key={b.id} style={[styles.bookingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.bookingHeader}>
                  <Text style={[styles.bookingEvent, { color: colors.foreground }]}>{b.eventType}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: b.status === "pending" ? "#FFF3CD" : b.status === "accepted" ? "#D4EDDA" : "#F8D7DA" }]}>
                    <Text style={[styles.statusText, { color: b.status === "pending" ? "#856404" : b.status === "accepted" ? "#155724" : "#721C24" }]}>
                      {b.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.bookingDetail, { color: colors.mutedForeground }]}>
                  {b.eventDate} — {b.message}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  emptyProfile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  emptyAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
    marginTop: 8,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  learnBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  learnBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  scrollContent: { paddingBottom: 40 },
  profileHero: {
    alignItems: "center",
    paddingBottom: 24,
    paddingHorizontal: 16,
    marginBottom: 0,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarLargeText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
  },
  profileName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  profileLocation: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 4,
  },
  artFormsList: {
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
  heroBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 14,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  bookingsSection: {
    paddingHorizontal: 16,
  },
  sectionTitle2: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 10,
  },
  bookingCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  bookingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  bookingEvent: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  bookingDetail: {
    fontSize: 12,
    lineHeight: 17,
  },
});
