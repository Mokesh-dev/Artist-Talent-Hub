import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ArtistCard } from "@/components/ArtistCard";
import { type ArtForm, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES: { label: string; value: ArtForm | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Yakshagana", value: "Yakshagana" },
  { label: "Bharatanatyam", value: "Bharatanatyam" },
  { label: "Kathakali", value: "Kathakali" },
  { label: "Madhubani", value: "Madhubani" },
  { label: "Tanjore", value: "Tanjore" },
  { label: "Warli", value: "Warli" },
  { label: "Gond", value: "Gond" },
  { label: "Kuchipudi", value: "Kuchipudi" },
  { label: "Folk Music", value: "Folk Music" },
  { label: "Pattachitra", value: "Pattachitra" },
];

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { artists } = useApp();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ArtForm | "All">("All");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    return artists.filter((a) => {
      const matchesSearch =
        !search ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.artForms.some((f) => f.toLowerCase().includes(search.toLowerCase())) ||
        a.hometown.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selected === "All" || a.artForms.includes(selected as ArtForm);
      return matchesSearch && matchesCategory;
    });
  }, [artists, search, selected]);

  const featured = useMemo(() => artists.filter((a) => a.featured), [artists]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.appTitle, { color: colors.primary }]}>Kalavidara-Balaga</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Folk Artist Hub</Text>
          </View>
          <Pressable
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/profile")}
          >
            <Feather name="user-plus" size={16} color="#fff" />
          </Pressable>
        </View>

        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search artists, art forms..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.value}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: selected === cat.value ? colors.primary : colors.muted,
                  borderColor: selected === cat.value ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setSelected(cat.value)}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: selected === cat.value ? "#fff" : colors.mutedForeground },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setTimeout(() => setRefreshing(false), 1000);
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          selected === "All" && !search ? (
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Featured Artists</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                {featured.map((a) => (
                  <Pressable
                    key={a.id}
                    style={[styles.featuredCard, { backgroundColor: colors.primary }]}
                    onPress={() => router.push(`/artist/${a.id}`)}
                  >
                    <View style={styles.featuredAvatar}>
                      <Text style={styles.featuredAvatarText}>
                        {a.name.split(" ").slice(0, 2).map((n) => n[0]).join("")}
                      </Text>
                    </View>
                    <Text style={styles.featuredName} numberOfLines={1}>{a.name}</Text>
                    <Text style={styles.featuredArt} numberOfLines={1}>{a.artForms[0]}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Artists</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => <ArtistCard artist={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="users" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No artists found</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Try a different search or category
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  categoriesScroll: { marginBottom: 4 },
  categoriesContent: { gap: 8, paddingRight: 8 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionHeader: { marginBottom: 4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  featuredCard: {
    width: 110,
    padding: 12,
    borderRadius: 14,
    marginRight: 10,
    alignItems: "center",
  },
  featuredAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  featuredAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  featuredName: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  featuredArt: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 10,
    textAlign: "center",
    marginTop: 2,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
});
