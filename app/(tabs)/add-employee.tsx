import { API_URL } from "@/constants/api";
import React, { useState } from "react";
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
import { addStyles } from "../../assets/styles/add.styles";
import { WebAlert } from "../../components/WebAlert";

const EmplyeeAddScreen = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [salary, setSalary] = useState("");
  const [loading, setLoading] = useState(false);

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

  const addEmployee = async () => {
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

      const res = await fetch(`${API_URL}`, {
        method: "POST",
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

  return (
    <View style={addStyles.container}>
      <KeyboardAvoidingView style={addStyles.keyboardView}>
        <ScrollView style={addStyles.scrollContent}>
          {/* Form */}
          <View style={addStyles.formContainer}>
            {/* Name Input */}
            <View style={addStyles.inputContainer}>
              <TextInput
                placeholder="enter name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setNameError("");
                }}
                autoCapitalize="words"
                style={[
                  addStyles.textInput,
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
            <View style={addStyles.inputContainer}>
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
                  addStyles.textInput,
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
            <View style={addStyles.inputContainer}>
              <TextInput
                placeholder="enter phone number (10 digits)"
                value={phone}
                onChangeText={handlePhoneChange}
                maxLength={10}
                keyboardType="numeric"
                style={[
                  addStyles.textInput,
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
            <View style={addStyles.inputContainer}>
              <TextInput
                placeholder="enter salary (e.g., 99.99)"
                keyboardType="numeric"
                value={salary}
                onChangeText={handleSalaryChange}
                style={[
                  addStyles.textInput,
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
              style={[addStyles.addButton, loading && addStyles.buttonDisabled]}
              disabled={loading}
              activeOpacity={0.8}
              onPress={addEmployee}
            >
              <Text style={addStyles.buttonText}>
                {!loading ? "Add Employee" : "Adding Employe...."}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default EmplyeeAddScreen;
