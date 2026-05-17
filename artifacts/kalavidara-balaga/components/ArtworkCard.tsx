import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { type Artwork } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ART_COLORS: Record<string, string> = {
  Madhubani: "#9B2D8E",
  Warli: "#8B5E3C",
  Tanjore: "#D4A017",
  Gond: "#27AE60",
  Pattachitra: "#C0392B",
  Yakshagana: "#C84B31",
  Kolam: "#2980B9",
};

interface Props {
  artwork: Artwork;
}

const ART_PATTERNS: Record<string, string> = {
  madhubani_1: "M",
  warli_1: "W",
  tanjore_1: "T",
  gond_1: "G",
};

export function ArtworkCard({ artwork }: Props) {
  const colors = useColors();
  const { toggleLike } = useApp();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const artColor = ART_COLORS[artwork.artForm] ?? colors.primary;

  const handleLike = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.3, useNativeDriver: true, speed: 50 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }),
    ]).start();
    toggleLike(artwork.id);
  };

  const letter = ART_PATTERNS[artwork.imageKey] ?? artwork.artForm[0];

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.imageArea, { backgroundColor: `${artColor}15` }]}>
        <View style={[styles.artSymbol, { backgroundColor: `${artColor}25` }]}>
          <Text style={[styles.artSymbolText, { color: artColor }]}>{letter}</Text>
        </View>
        <View style={[styles.artBadge, { backgroundColor: artColor }]}>
          <Text style={styles.artBadgeText}>{artwork.artForm}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
              {artwork.title}
            </Text>
            <Text style={[styles.artist, { color: colors.mutedForeground }]} numberOfLines={1}>
              by {artwork.artistName}
            </Text>
          </View>
          <Pressable onPress={handleLike} style={styles.likeBtn} hitSlop={8}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Feather
                name={artwork.liked ? "heart" : "heart"}
                size={18}
                color={artwork.liked ? "#E53935" : colors.mutedForeground}
              />
            </Animated.View>
            <Text style={[styles.likeCount, { color: artwork.liked ? "#E53935" : colors.mutedForeground }]}>
              {artwork.likes}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.medium, { color: colors.mutedForeground }]} numberOfLines={1}>
          {artwork.medium}
        </Text>

        <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
          {artwork.description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  imageArea: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  artSymbol: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  artSymbolText: {
    fontSize: 36,
    fontWeight: "800",
  },
  artBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  artBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  info: {
    padding: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  artist: {
    fontSize: 12,
    marginBottom: 2,
  },
  likeBtn: {
    alignItems: "center",
    gap: 2,
    paddingLeft: 8,
  },
  likeCount: {
    fontSize: 11,
    fontWeight: "600",
  },
  medium: {
    fontSize: 11,
    marginBottom: 6,
    fontStyle: "italic",
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
});
