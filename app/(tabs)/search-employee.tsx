import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import EmployeeCard from "../../components/EmployeeCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { API_URL } from "../../constants/api";
import { COLORS } from "../../constants/colors";
import { useDebounce } from "../../hooks/useDebounce";

const EmployeeSearchScreen = () => {
  type Employee = {
    id: string;
    name: string;
    email: string;
    phone: string;
    salary: number;
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false); // start false
  const [emp, setEmp] = useState<Employee[]>([]);
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const performSearch = async (query: string): Promise<Employee[]> => {
    if (!query.trim()) return []; // no call on empty

    const res = await fetch(
      `${API_URL}/search?q=${encodeURIComponent(query)}&page=1&pageSize=25`
    );
    const data = await res.json();

    // Expect API: { items: Employee[], total, page, pageSize }
    if (Array.isArray(data.items)) return data.items;

    // (Optional fallback if your API is wrong)
    if (
      data &&
      typeof data === "object" &&
      data.items &&
      typeof data.items === "object"
    ) {
      const obj = data.items;
      const numericKeys = Object.keys(obj).filter((k) => !isNaN(Number(k)));
      return numericKeys
        .map((k) => obj[k])
        .filter((v) => v && typeof v === "object");
    }

    return [];
  };

  useEffect(() => {
    const handleSearch = async () => {
      const q = debouncedSearchQuery.trim();

      if (!q) {
        setEmp([]);
        setLoading(false); // ⬅️ ensure spinner stops
        return;
      }

      setLoading(true);
      try {
        const results = await performSearch(q);
        setEmp(results);
      } catch (err) {
        console.error("Error searching:", err);
        setEmp([]);
      } finally {
        setLoading(false);
      }
    };

    handleSearch();
  }, [debouncedSearchQuery]);

  // Render
  if (loading) return <LoadingSpinner message="Searching employees..." />;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.background,
      }}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 16,
        }}
      >
        {/* Search Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: COLORS.card,
            borderRadius: 16,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderWidth: 1,
            borderColor: COLORS.border,
            shadowColor: COLORS.shadow,
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons
            name="search"
            style={{ marginRight: 12 }}
            color={COLORS.textLight}
            size={20}
          />
          <TextInput
            placeholder="Search an employee"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            style={{
              flex: 1,
              fontSize: 16,
              color: COLORS.text,
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={{ padding: 4 }}
            >
              <Ionicons
                name="close-circle"
                color={COLORS.textLight}
                size={20}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Found Text */}
      <View
        style={{
          flex: 1,
          paddingHorizontal: 16,
          marginTop: 8,
        }}
      >
        {/* Search Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            marginTop: 16,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: COLORS.text,
              flex: 1,
            }}
          >
            {searchQuery
              ? `Results for ${searchQuery}`
              : "Your search will be displayed below"}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: COLORS.text,
              fontWeight: "500",
            }}
          >
            {searchQuery ? `${emp.length} found` : ""}
          </Text>
        </View>

        {/* Search Result */}
        {loading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <LoadingSpinner message="Test" />
          </View>
        ) : !searchQuery ? (
          <StartSearch />
        ) : (
          <FlatList
            data={emp}
            renderItem={({ item }) => <EmployeeCard emp={item} />}
            numColumns={1}
            ListEmptyComponent={<NoResultsFound />}
          />
        )}
      </View>
    </View>
  );
};

export default EmployeeSearchScreen;

function NoResultsFound() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 64,
      }}
    >
      <Ionicons name="search-outline" size={64} color={COLORS.textLight} />
      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: COLORS.text,
          marginTop: 16,
          marginBottom: 8,
        }}
      >
        No Employee Found
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: COLORS.textLight,
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        Try adjusting your search or try different key words
      </Text>
    </View>
  );
}

function StartSearch() {
  return (
    <View
      style={{
        flex: 1,

        alignItems: "center",
        paddingVertical: 32,
      }}
    >
      <View
        style={{
          marginBottom: 10,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image
          source={require("../../assets/images/start-search.svg")}
          style={{
            width: 220,
            height: 320,
          }}
          contentFit="contain"
        />
      </View>

      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: COLORS.text,
          marginTop: 16,
          marginBottom: 8,
        }}
      >
        Employee Search
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: COLORS.textLight,
          textAlign: "center",
          lineHeight: 20,
          paddingHorizontal: 10,
        }}
      >
        Search for ann employee by entering their name or email in the serah box
      </Text>
    </View>
  );
}
