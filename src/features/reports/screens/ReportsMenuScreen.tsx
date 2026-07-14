import React from "react";
import { View, StyleSheet, Pressable, StatusBar, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

import { COLORS, ThemedText } from "@/shared";

export default function ReportsMenuScreen() {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      {/* Blobs decorativos */}
      <View style={styles.blobTopRight} />
      <View style={styles.blobBottomLeft} />

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIconBox}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerIconGradient}
            >
              <MaterialIcons name="assessment" size={32} color={COLORS.onPrimary} />
            </LinearGradient>
          </View>

          <ThemedText type="brandTitle" style={styles.headerTitle}>
            Centro de Reportes
          </ThemedText>
          <ThemedText type="label" color="onSurfaceVariant" style={styles.headerSubtitle}>
            Selecciona una opción para generar y descargar los reportes de incidencias.
          </ThemedText>
        </View>

        {/* Menu Options */}
        <View style={styles.menuContainer}>
          {/* Opción 1: Reportes por Clase */}
          <Pressable
            style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]}
            onPress={() => navigation.navigate("ReporteClase")}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${COLORS.secondaryFixed}55` }]}>
              <MaterialIcons name="school" size={28} color={COLORS.secondary} />
            </View>
            <View style={styles.menuTexts}>
              <ThemedText type="body" color="onSurface" style={styles.menuTitle}>
                Reportes por Clase
              </ThemedText>
              <ThemedText type="label" color="onSurfaceVariant" style={styles.menuDescription}>
                Descarga el PDF con las incidencias agrupadas de un aula completa.
              </ThemedText>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={COLORS.outline} />
          </Pressable>

          {/* Opción 2: Reporte de Estudiante */}
          <Pressable
            style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]}
            onPress={() => navigation.navigate("ReporteEstudiante")}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${COLORS.primaryFixed}55` }]}>
              <MaterialIcons name="person" size={28} color={COLORS.primary} />
            </View>
            <View style={styles.menuTexts}>
              <ThemedText type="body" color="onSurface" style={styles.menuTitle}>
                Reporte de Estudiante
              </ThemedText>
              <ThemedText type="label" color="onSurfaceVariant" style={styles.menuDescription}>
                Descarga el reporte de incidencias de un estudiante mediante su código.
              </ThemedText>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={COLORS.outline} />
          </Pressable>
        </View>

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="info-outline" size={18} color={COLORS.tertiary} />
            <ThemedText type="label" color="onSurfaceVariant" style={styles.infoText}>
              Los reportes generados se guardan directamente en el almacenamiento de tu dispositivo.
            </ThemedText>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  blobTopRight: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 9999,
    backgroundColor: COLORS.secondaryFixed,
    opacity: 0.12,
  },
  blobBottomLeft: {
    position: "absolute",
    bottom: -80,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 9999,
    backgroundColor: COLORS.primaryFixed,
    opacity: 0.1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
    gap: 32,
    justifyContent: "center",
  },

  // Header
  header: {
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  headerIconBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 8,
    ...Platform.select({
      ios: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 16 },
      android: { elevation: 6 },
    }),
  },
  headerIconGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    textAlign: "center",
    fontFamily: "PlusJakartaSans_800ExtraBold",
  },
  headerSubtitle: {
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 20,
  },

  // Menu List
  menuContainer: {
    gap: 16,
  },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 20,
    padding: 16,
    gap: 16,
    ...Platform.select({
      ios: { shadowColor: COLORS.onSurface, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 16 },
      android: { elevation: 3 },
    }),
  },
  menuCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
    backgroundColor: COLORS.surfaceContainerLow,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  menuTexts: {
    flex: 1,
    gap: 4,
  },
  menuTitle: {
    fontSize: 16,
    fontFamily: "Manrope_700Bold",
  },
  menuDescription: {
    fontSize: 12,
    lineHeight: 16,
  },

  // Info Card
  infoCard: {
    backgroundColor: `${COLORS.tertiaryFixed}33`,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.tertiaryFixedDim}44`,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  infoText: {
    flex: 1,
    lineHeight: 18,
  },
});
