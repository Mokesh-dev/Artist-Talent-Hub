import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ArtForm =
  | "Yakshagana"
  | "Bharatanatyam"
  | "Kolam"
  | "Madhubani"
  | "Warli"
  | "Tanjore"
  | "Kathakali"
  | "Kuchipudi"
  | "Pattachitra"
  | "Gond"
  | "Folk Music"
  | "Puppet Theatre";

export interface Artist {
  id: string;
  name: string;
  artForms: ArtForm[];
  bio: string;
  hometown: string;
  yearsExperience: number;
  rating: number;
  reviewCount: number;
  isAvailable: boolean;
  profileImage?: string;
  specialties: string;
  contact: string;
  featured: boolean;
}

export interface Artwork {
  id: string;
  artistId: string;
  artistName: string;
  title: string;
  artForm: ArtForm;
  medium: string;
  description: string;
  imageKey: string;
  likes: number;
  liked: boolean;
}

export interface BookingRequest {
  id: string;
  artistId: string;
  artistName: string;
  eventDate: string;
  eventType: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

interface AppContextType {
  artists: Artist[];
  artworks: Artwork[];
  bookings: BookingRequest[];
  myProfile: Artist | null;
  addArtist: (artist: Artist) => void;
  updateArtist: (artist: Artist) => void;
  addArtwork: (artwork: Artwork) => void;
  toggleLike: (artworkId: string) => void;
  addBooking: (booking: BookingRequest) => void;
  setMyProfile: (profile: Artist) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const SAMPLE_ARTISTS: Artist[] = [
  {
    id: "1",
    name: "Ravi Shankar Hegde",
    artForms: ["Yakshagana"],
    bio: "A master of Yakshagana for over 30 years, Ravi Shankar has performed across Karnataka and internationally, bringing this ancient theatre form to modern audiences with unparalleled energy and devotion.",
    hometown: "Udupi, Karnataka",
    yearsExperience: 30,
    rating: 4.9,
    reviewCount: 128,
    isAvailable: true,
    specialties: "Traditional male roles (Purusha Vesha), fight sequences, vocal performance",
    contact: "ravi.yaksha@gmail.com",
    featured: true,
  },
  {
    id: "2",
    name: "Lakshmi Devi Nair",
    artForms: ["Bharatanatyam", "Kuchipudi"],
    bio: "Trained under Guru Padma Subramaniam, Lakshmi Devi has dedicated her life to classical dance. She runs a gurukul in Chennai where she teaches the next generation of dancers.",
    hometown: "Chennai, Tamil Nadu",
    yearsExperience: 22,
    rating: 4.8,
    reviewCount: 95,
    isAvailable: true,
    specialties: "Margam performances, Abhinaya expressions, choreography",
    contact: "lakshmi.bharata@gmail.com",
    featured: true,
  },
  {
    id: "3",
    name: "Mithila Devi Thakur",
    artForms: ["Madhubani"],
    bio: "Born into a family of Madhubani painters in Mithila, Mithila Devi has been painting since age seven. Her work depicts stories from the Ramayana and local folklore.",
    hometown: "Madhubani, Bihar",
    yearsExperience: 18,
    rating: 4.7,
    reviewCount: 67,
    isAvailable: true,
    specialties: "Kohbar paintings, deity depictions, natural dye techniques",
    contact: "mithila.art@gmail.com",
    featured: false,
  },
  {
    id: "4",
    name: "Gopal Sinha",
    artForms: ["Warli", "Pattachitra"],
    bio: "Gopal Sinha is a tribal artist from the Warli community who has preserved and promoted Warli folk painting through exhibitions across India and Europe.",
    hometown: "Dahanu, Maharashtra",
    yearsExperience: 15,
    rating: 4.6,
    reviewCount: 43,
    isAvailable: false,
    specialties: "Tarpa dance murals, wedding scenes, rice paste technique",
    contact: "gopal.warli@gmail.com",
    featured: false,
  },
  {
    id: "5",
    name: "Krishnamurthy Naidu",
    artForms: ["Tanjore"],
    bio: "A third-generation Tanjore painting master, Krishnamurthy creates exquisite works with gold foil and semi-precious stones, depicting Hindu deities with divine precision.",
    hometown: "Thanjavur, Tamil Nadu",
    yearsExperience: 35,
    rating: 4.9,
    reviewCount: 210,
    isAvailable: true,
    specialties: "Gold foil work, gem embedding, religious iconography",
    contact: "tanjore.master@gmail.com",
    featured: true,
  },
  {
    id: "6",
    name: "Anita Gond",
    artForms: ["Gond"],
    bio: "Anita is a celebrated Gond artist from Madhya Pradesh. Her bold, intricate works capturing nature spirits and tribal mythology have been exhibited at national galleries.",
    hometown: "Patangarh, Madhya Pradesh",
    yearsExperience: 20,
    rating: 4.8,
    reviewCount: 81,
    isAvailable: true,
    specialties: "Digna patterns, nature spirit paintings, canvas works",
    contact: "anita.gond@gmail.com",
    featured: false,
  },
];

const SAMPLE_ARTWORKS: Artwork[] = [
  {
    id: "a1",
    artistId: "3",
    artistName: "Mithila Devi Thakur",
    title: "Sita's Garden",
    artForm: "Madhubani",
    medium: "Natural pigments on handmade paper",
    description: "A vibrant depiction of Sita in the Ashok Vatika, surrounded by lotus flowers and peacocks in traditional Madhubani style.",
    imageKey: "madhubani_1",
    likes: 142,
    liked: false,
  },
  {
    id: "a2",
    artistId: "4",
    artistName: "Gopal Sinha",
    title: "Tarpa Dance",
    artForm: "Warli",
    medium: "Rice paste on mud wall",
    description: "A classic Warli composition showing the communal Tarpa dance around the Chowk, rendered in traditional white on terracotta.",
    imageKey: "warli_1",
    likes: 98,
    liked: false,
  },
  {
    id: "a3",
    artistId: "5",
    artistName: "Krishnamurthy Naidu",
    title: "Lord Ganesha",
    artForm: "Tanjore",
    medium: "Gold foil, semi-precious stones on wood",
    description: "An exquisite Tanjore masterpiece featuring Ganesha adorned with 24-carat gold foil and ruby embellishments.",
    imageKey: "tanjore_1",
    likes: 287,
    liked: false,
  },
  {
    id: "a4",
    artistId: "6",
    artistName: "Anita Gond",
    title: "Forest Spirits",
    artForm: "Gond",
    medium: "Acrylic on canvas",
    description: "Bold Gond work depicting the spirit of the Sal forest, with animals and trees rendered in vibrant dotted patterns.",
    imageKey: "gond_1",
    likes: 176,
    liked: false,
  },
];

const STORAGE_KEY = "kb_app_data_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [artists, setArtists] = useState<Artist[]>(SAMPLE_ARTISTS);
  const [artworks, setArtworks] = useState<Artwork[]>(SAMPLE_ARTWORKS);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [myProfile, setMyProfileState] = useState<Artist | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const data = JSON.parse(raw);
          if (data.artworks) setArtworks(data.artworks);
          if (data.bookings) setBookings(data.bookings);
          if (data.myProfile) setMyProfileState(data.myProfile);
          if (data.extraArtists) {
            setArtists((prev) => {
              const ids = new Set(prev.map((a) => a.id));
              const extras = data.extraArtists.filter((a: Artist) => !ids.has(a.id));
              return [...prev, ...extras];
            });
          }
        } catch {}
      }
    });
  }, []);

  const persist = useCallback(
    (
      newArtworks: Artwork[],
      newBookings: BookingRequest[],
      profile: Artist | null,
      extraArtists: Artist[]
    ) => {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ artworks: newArtworks, bookings: newBookings, myProfile: profile, extraArtists })
      );
    },
    []
  );

  const addArtist = useCallback(
    (artist: Artist) => {
      setArtists((prev) => {
        const next = [...prev, artist];
        persist(artworks, bookings, myProfile, next.filter((a) => !SAMPLE_ARTISTS.find((s) => s.id === a.id)));
        return next;
      });
    },
    [artworks, bookings, myProfile, persist]
  );

  const updateArtist = useCallback(
    (artist: Artist) => {
      setArtists((prev) => prev.map((a) => (a.id === artist.id ? artist : a)));
    },
    []
  );

  const addArtwork = useCallback(
    (artwork: Artwork) => {
      setArtworks((prev) => {
        const next = [...prev, artwork];
        persist(next, bookings, myProfile, artists.filter((a) => !SAMPLE_ARTISTS.find((s) => s.id === a.id)));
        return next;
      });
    },
    [bookings, myProfile, artists, persist]
  );

  const toggleLike = useCallback(
    (artworkId: string) => {
      setArtworks((prev) => {
        const next = prev.map((aw) =>
          aw.id === artworkId
            ? { ...aw, liked: !aw.liked, likes: aw.liked ? aw.likes - 1 : aw.likes + 1 }
            : aw
        );
        persist(next, bookings, myProfile, artists.filter((a) => !SAMPLE_ARTISTS.find((s) => s.id === a.id)));
        return next;
      });
    },
    [bookings, myProfile, artists, persist]
  );

  const addBooking = useCallback(
    (booking: BookingRequest) => {
      setBookings((prev) => {
        const next = [...prev, booking];
        persist(artworks, next, myProfile, artists.filter((a) => !SAMPLE_ARTISTS.find((s) => s.id === a.id)));
        return next;
      });
    },
    [artworks, myProfile, artists, persist]
  );

  const setMyProfile = useCallback(
    (profile: Artist) => {
      setMyProfileState(profile);
      persist(artworks, bookings, profile, artists.filter((a) => !SAMPLE_ARTISTS.find((s) => s.id === a.id)));
    },
    [artworks, bookings, artists, persist]
  );

  return (
    <AppContext.Provider
      value={{
        artists,
        artworks,
        bookings,
        myProfile,
        addArtist,
        updateArtist,
        addArtwork,
        toggleLike,
        addBooking,
        setMyProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
