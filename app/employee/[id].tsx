import LoadingSpinner from "@/components/LoadingSpinner";
import { WebAlert } from "@/components/WebAlert";
import { API_URL } from "@/constants/api";
import { COLORS } from "@/constants/colors";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { employeeStyles } from "../../assets/styles/employee.styles";

const EmployeeDetailScreen = () => {
  const { id: empId } = useLocalSearchParams();
  const [loading, setLoading] = useState(false); // start false
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [salary, setSalary] = useState("");

  // Error states
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [salaryError, setSalaryError] = useState("");

  // Validation functions
  const validateName = (name: string) => {
    if (!name.trim()) {
      return "Name is required";
    }
    if (name.trim().length < 2) {
      return "Name must be at least 2 characters";
    }
    if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      return "Name can only contain letters and spaces";
    }
    return "";
  };

  const validateEmail = (email: string) => {
    if (!email.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const validatePhone = (phone: string) => {
    if (!phone.trim()) {
      return "Phone number is required";
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      return "Phone number must be exactly 10 digits";
    }
    return "";
  };

  const validateSalary = (salary: string) => {
    if (!salary.trim()) {
      return "Salary is required";
    }

    // Check if it's a valid number
    const salaryNum = parseFloat(salary);
    if (isNaN(salaryNum)) {
      return "Salary must be a valid number";
    }

    // Check if it's positive
    if (salaryNum <= 0) {
      return "Salary must be greater than 0";
    }

    // Check decimal format (must have exactly 2 decimal places)
    const decimalRegex = /^\d+\.\d{2}$/;
    if (!decimalRegex.test(salary)) {
      return "Salary must be in format: 99.99 (with exactly 2 decimal places)";
    }

    return "";
  };

  // Format salary
  const formatSalary = (value: string) => {
    // Remove any non-numeric characters except decimal point
    let cleaned = value.replace(/[^\d.]/g, "");

    // Ensure only one decimal point
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = parts[0] + "." + parts.slice(1).join("");
    }

    // Limit to 2 decimal places
    if (parts.length === 2 && parts[1].length > 2) {
      cleaned = parts[0] + "." + parts[1].substring(0, 2);
    }

    return cleaned;
  };

  const handleSalaryChange = (value: string) => {
    const formatted = formatSalary(value);
    setSalary(formatted);
    setSalaryError("");
  };

  // Format phone
  const formatPhone = (value: string) => {
    // Remove any non-numeric characters
    let cleaned = value.replace(/[^\d]/g, "");

    // Limit to exactly 10 digits
    if (cleaned.length > 10) {
      cleaned = cleaned.substring(0, 10);
    }

    return cleaned;
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    setPhone(formatted);
    setPhoneError("");
  };

  const validateForm = () => {
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const phoneErr = validatePhone(phone);
    const salaryErr = validateSalary(salary);

    setNameError(nameErr);
    setEmailError(emailErr);
    setPhoneError(phoneErr);
    setSalaryError(salaryErr);

    return !nameErr && !emailErr && !phoneErr && !salaryErr;
  };

  const editEmployee = async () => {
    if (!validateForm()) {
      if (Platform.OS === "web") {
        WebAlert("Validation Error", "Please fix the errors in the form");
      } else {
        Alert.alert("Validation Error", "Please fix the errors in the form");
      }
      return;
    }

    setLoading(true);
    try {
      // Format salary to ensure it has 2 decimal places
      const formattedSalary = parseFloat(salary).toFixed(2);

      const res = await fetch(`${API_URL}/${empId}`, {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          salary: formattedSalary,
        }),
      });

      console.log(res);

      // Reset form after successful submission
      setName("");
      setEmail("");
      setPhone("");
      setSalary("");
      setNameError("");
      setEmailError("");
      setPhoneError("");
      setSalaryError("");

      if (Platform.OS === "web") {
        WebAlert("Success", "Employee added successfully!");
      } else {
        Alert.alert("Success", "Employee added successfully!");
      }
    } catch (error) {
      if (Platform.OS === "web") {
        WebAlert("Error", "Failed to add employee. Please try again.");
      }
      Alert.alert("Error", "Failed to add employee. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const searchEmployees = async () => {
      try {
        const response = await fetch(`${API_URL}/${empId}`);
        if (!response.ok) throw new Error("failed to fetch employees");
        const data = await response.json();
        setName(data.name);
        setEmail(data.email);
        setPhone(data.phone);
        setSalary(data.salary);
      } catch (error) {
        console.log("Error loading favorites", error);
        Alert.alert("Error", "Failed to load employees.");
      } finally {
        setLoading(false);
      }
    };
    searchEmployees();
  }, []);

  if (loading) return <LoadingSpinner message="Searching employee..." />;

  return (
    <View style={employeeStyles.container}>
      <KeyboardAvoidingView style={employeeStyles.keyboardView}>
        <ScrollView style={employeeStyles.scrollContent}>
          <View style={employeeStyles.textContainer}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: COLORS.text,
                flex: 1,
              }}
            >
              Employee Search: {name}
            </Text>
          </View>

          {/* Form */}
          <View style={employeeStyles.formContainer}>
            {/* Name Input */}
            <View style={employeeStyles.inputContainer}>
              <TextInput
                placeholder="enter name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setNameError("");
                }}
                autoCapitalize="words"
                style={[
                  employeeStyles.textInput,
                  nameError && { borderColor: "red", borderWidth: 1 },
                ]}
              />
              {nameError ? (
                <Text style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                  {nameError}
                </Text>
              ) : null}
            </View>

            {/* Email Input */}
            <View style={employeeStyles.inputContainer}>
              <TextInput
                placeholder="enter email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setEmailError("");
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  employeeStyles.textInput,
                  emailError && { borderColor: "red", borderWidth: 1 },
                ]}
              />
              {emailError ? (
                <Text style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                  {emailError}
                </Text>
              ) : null}
            </View>

            {/* Phone Input */}
            <View style={employeeStyles.inputContainer}>
              <TextInput
                placeholder="enter phone number (10 digits)"
                value={phone}
                onChangeText={handlePhoneChange}
                maxLength={10}
                keyboardType="numeric"
                style={[
                  employeeStyles.textInput,
                  phoneError && { borderColor: "red", borderWidth: 1 },
                ]}
              />
              {phoneError ? (
                <Text style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                  {phoneError}
                </Text>
              ) : null}
            </View>

            {/* Salary Input */}
            <View style={employeeStyles.inputContainer}>
              <TextInput
                placeholder="enter salary (e.g., 99.99)"
                keyboardType="numeric"
                value={salary}
                onChangeText={handleSalaryChange}
                style={[
                  employeeStyles.textInput,
                  salaryError && { borderColor: "red", borderWidth: 1 },
                ]}
              />
              {salaryError ? (
                <Text style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                  {salaryError}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={[
                employeeStyles.addButton,
                loading && employeeStyles.buttonDisabled,
              ]}
              disabled={loading}
              activeOpacity={0.8}
              onPress={editEmployee}
            >
              <Text style={employeeStyles.buttonText}>
                {!loading ? "Edit Employee" : "Editing Employe...."}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default EmployeeDetailScreen;
