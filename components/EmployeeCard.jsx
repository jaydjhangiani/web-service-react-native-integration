import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../constants/colors.js";

const EmployeeCard = ({ emp }) => {
  const router = useRouter();
  return (
    <View
      style={{
        // width: cardWidth,
        backgroundColor: COLORS.card,
        borderRadius: 4,
        marginBottom: 16,
        shadowColor: COLORS.shadow,
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        overflow: "hidden",
        padding: 10,
      }}
    >
      <Text
        style={{
          fontSize: 18,
          fontWeight: "700",
          color: COLORS.text,
          //   marginBottom: 4,
          lineHeight: 20,
        }}
      >
        {emp.name}
      </Text>
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          justifyContent: "space-between",
          marginVertical: 4,
          alignItems: "center",
          //   lineHeight: 20,
        }}
      >
        <Text>
          {emp.email} | {emp.phone}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: COLORS.background,
            paddingHorizontal: 10,
            paddingVertical: 3,
            borderRadius: 5,
            borderWidth: 2,
            borderColor: COLORS.primary,
          }}
        >
          <Text
            style={{
              paddingHorizontal: 5,
            }}
          >
            Edit
          </Text>
          <TouchableOpacity onPress={() => router.push(`/employee/${emp.id}`)}>
            <Ionicons name="create-outline" size={20} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default EmployeeCard;
