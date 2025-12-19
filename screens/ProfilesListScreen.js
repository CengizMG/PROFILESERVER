import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { api } from "../api/client";

export default function ProfilesListScreen({ navigation }) {
  const [profiles, setProfiles] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchProfiles = async (isRefreshing = false) => {
    if (loading || (!hasMore && !isRefreshing)) return;

    setLoading(true);
    setError(null);
    try {
      const currentPage = isRefreshing ? 1 : page;
      const res = await api.get(`/profiles?page=${currentPage}&limit=10`);

      if (res.data.length === 0) {
        setHasMore(false);
      } else {
        setProfiles((prev) =>
          isRefreshing ? res.data : [...prev, ...res.data]
        );
        setPage((prev) => (isRefreshing ? 2 : prev + 1));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setHasMore(true);
    fetchProfiles(true);
  };

  const renderItem = ({ item }) => (
    <Pressable
      style={styles.card}
      onPress={() => navigation.navigate("ProfileDetail", { id: item.id })}
    >
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.email}>{item.email}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={profiles}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        onEndReached={() => fetchProfiles()}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListFooterComponent={
          loading && <ActivityIndicator size="large" color="#007AFF" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  card: {
    backgroundColor: "white",
    padding: 16,
    margin: 8,
    borderRadius: 8,
    elevation: 3,
  },
  name: { fontSize: 18, fontWeight: "bold" },
  email: { color: "#666" },
});
