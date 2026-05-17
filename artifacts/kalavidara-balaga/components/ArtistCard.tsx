import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { type Artist } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  artist: Artist;
  compact?: boolean;
}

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

export function ArtistCard({ artist, compact }: Props) {
  const colors = useColors();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/artist/${artist.id}`);
  };

  const initials = artist.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const primaryColor = ART_FORM_COLORS[artist.artForms[0]] ?? colors.primary;

  if (compact) {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.compact,
          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={handlePress}
      >
        <View style={[styles.compactAvatar, { backgroundColor: primaryColor }]}>
          <Text style={styles.compactAvatarText}>{initials}</Text>
        </View>
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: colors.foreground }]} numberOfLines={1}>
            {artist.name}
          </Text>
          <Text style={[styles.compactArt, { color: colors.mutedForeground }]} numberOfLines={1}>
            {artist.artForms.join(", ")}
          </Text>
        </View>
        {artist.isAvailable && (
          <View style={[styles.availDot, { backgroundColor: "#27AE60" }]} />
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
      ]}
      onPress={handlePress}
    >
      {artist.featured && (
        <View style={[styles.featuredBadge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.featuredText, { color: colors.secondaryForeground }]}>Featured</Text>
        </View>
      )}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: primaryColor }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {artist.name}
          </Text>
          <Text style={[styles.hometown, { color: colors.mutedForeground }]} numberOfLines={1}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} /> {artist.hometown}
          </Text>
          <View style={styles.ratingRow}>
            <Feather name="star" size={12} color={colors.gold ?? "#D4A017"} />
            <Text style={[styles.rating, { color: colors.foreground }]}>
              {" "}{artist.rating.toFixed(1)}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
              {" "}({artist.reviewCount})
            </Text>
          </View>
        </View>
        <View style={[styles.availBadge, { backgroundColor: artist.isAvailable ? "#E8F5E9" : "#FFEBEE" }]}>
          <View style={[styles.availDot2, { backgroundColor: artist.isAvailable ? "#27AE60" : "#E53935" }]} />
        </View>
      </View>

      <View style={styles.artForms}>
        {artist.artForms.slice(0, 3).map((form) => (
          <View
            key={form}
            style={[styles.artBadge, { backgroundColor: `${ART_FORM_COLORS[form] ?? colors.primary}18` }]}
          >
            <Text style={[styles.artBadgeText, { color: ART_FORM_COLORS[form] ?? colors.primary }]}>
              {form}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[styles.bio, { color: colors.mutedForeground }]} numberOfLines={2}>
        {artist.bio}
      </Text>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text style={[styles.experience, { color: colors.mutedForeground }]}>
          {artist.yearsExperience} yrs experience
        </Text>
        <View style={styles.bookBtn}>
          <Text style={[styles.bookBtnText, { color: colors.primary }]}>View Profile</Text>
          <Feather name="arrow-right" size={13} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 2,
  },
  hometown: {
    fontSize: 12,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    fontSize: 13,
    fontWeight: "600",
  },
  reviewCount: {
    fontSize: 12,
  },
  availBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  availDot2: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  artForms: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  artBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  artBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  bio: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
  },
  experience: {
    fontSize: 12,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bookBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  compact: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  compactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  compactAvatarText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  compactInfo: {
    flex: 1,
  },
  compactName: {
    fontSize: 14,
    fontWeight: "600",
  },
  compactArt: {
    fontSize: 12,
  },
  availDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export const ART_FORM_COLORS_MAP = ART_FORM_COLORS;
