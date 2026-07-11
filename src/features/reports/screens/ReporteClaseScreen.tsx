import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Platform,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

import { COLORS, ThemedText } from "@/shared";
import { downloadClassIncidentReport } from "@/features/reports/services/reportService";
import api from "@/features/auth/services/auth";
import useAuth from "@/features/auth/hooks/useAuth";

type Clase = {
  id: number;
  name: string;
  teacherName?: string;
};

/**
 * ReporteClaseScreen
 * Disponible para COORDINADOR y PROFESOR.
 * Lista las clases disponibles y permite descargar/compartir el PDF
 * de incidencias de la clase seleccionada vía:
 *   GET /api/reports/classes/{classId}/incidents
 */
export default function ReporteClaseScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();

  const [clases, setClases] = useState<Clase[]>([]);
  const [loadingClases, setLoadingClases] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Cargar clases al montar
  useEffect(() => {
    const fetchClases = async () => {
      try {
        setLoadingClases(true);
        const endpoint = user?.role === "PROFESOR" ? "/api/classes/my-classes" : "/api/classes";
        const res = await api.get(endpoint);
        setClases(res.data?.data ?? []);
      } catch (error) {
        console.error("Error cargando clases:", error);
        Alert.alert("Error", "No se pudo cargar la lista de clases.");
      } finally {
        setLoadingClases(false);
      }
    };
    fetchClases();
  }, [user?.role]);

  const handleDownload = async (clase: Clase) => {
    setDownloadingId(clase.id);
    try {
      await downloadClassIncidentReport(clase.id, clase.name);
    } catch (error: any) {
      Alert.alert(
        "Error al generar reporte",
        error?.message ?? "No se pudo descargar el reporte. Intenta nuevamente."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const renderClaseItem = ({ item }: { item: Clase }) => {
    const isDownloading = downloadingId === item.id;
    return (
      <View style={styles.claseCard}>
        <View style={styles.claseInfo}>
          <View style={styles.claseIconBox}>
            <MaterialIcons name="school" size={22} color={COLORS.primary} />
          </View>
          <View style={styles.claseTexts}>
            <ThemedText type="body" color="onSurface" style={{ fontFamily: "Manrope_700Bold" }} numberOfLines={1}>
              {item.name}
            </ThemedText>
            {item.teacherName ? (
              <ThemedText type="label" color="onSurfaceVariant" numberOfLines={1}>
                Prof. {item.teacherName}
              </ThemedText>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={() => handleDownload(item)}
          disabled={isDownloading || downloadingId !== null}
          style={({ pressed }) => [
            styles.downloadChip,
            pressed && !isDownloading && styles.downloadChipPressed,
            (downloadingId !== null && !isDownloading) && styles.downloadChipDisabled,
          ]}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color={COLORS.onPrimary} />
          ) : (
            <MaterialIcons name="download" size={18} color={COLORS.onPrimary} />
          )}
          <ThemedText type="label" style={styles.downloadChipText}>
            {isDownloading ? "Generando..." : "PDF"}
          </ThemedText>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      {/* Blobs decorativos */}
      <View style={styles.blobTopRight} />
      <View style={styles.blobBottomLeft} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          </Pressable>

          <View style={styles.headerIconBox}>
            <LinearGradient
              colors={[COLORS.secondary, COLORS.secondaryContainer]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerIconGradient}
            >
              <MaterialIcons name="picture-as-pdf" size={28} color={COLORS.onSecondary} />
            </LinearGradient>
          </View>

          <ThemedText type="brandTitle" style={styles.headerTitle}>
            Reportes por Clase
          </ThemedText>
          <ThemedText type="label" color="onSurfaceVariant" style={styles.headerSubtitle}>
            Selecciona una clase para descargar el reporte PDF de sus incidencias.
          </ThemedText>
        </View>

        {/* Lista de clases */}
        <View style={styles.listContainer}>
          <View style={styles.listHeader}>
            <ThemedText type="body" color="onSurface" style={{ fontFamily: "Manrope_700Bold" }}>Clases disponibles</ThemedText>
            {!loadingClases && (
              <View style={styles.countBadge}>
                <ThemedText type="label" style={styles.countText}>
                  {clases.length}
                </ThemedText>
              </View>
            )}
          </View>

          {loadingClases ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.secondary} />
              <ThemedText type="label" color="onSurfaceVariant" style={{ marginTop: 12 }}>
                Cargando clases...
              </ThemedText>
            </View>
          ) : clases.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="folder-off" size={48} color={COLORS.outlineVariant} />
              <ThemedText type="body" color="onSurfaceVariant" style={{ marginTop: 12, textAlign: "center" }}>
                No hay clases disponibles.
              </ThemedText>
            </View>
          ) : (
            <FlatList
              data={clases}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderClaseItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              contentContainerStyle={styles.flatListContent}
            />
          )}
        </View>

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="info-outline" size={18} color={COLORS.secondary} />
            <ThemedText type="label" color="onSurfaceVariant" style={styles.infoText}>
              Cada reporte PDF incluye todas las incidencias registradas en la clase, agrupadas por estudiante.
            </ThemedText>
          </View>
        </View>
      </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 48,
    gap: 20,
  },

  // Header
  header: {
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  backButton: {
    alignSelf: "flex-start",
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  headerIconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 8,
    ...Platform.select({
      ios: { shadowColor: COLORS.secondary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16 },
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
    fontSize: 22,
    textAlign: "center",
  },
  headerSubtitle: {
    textAlign: "center",
    paddingHorizontal: 16,
    lineHeight: 20,
  },

  // Badge permiso
  permisoBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    backgroundColor: `${COLORS.secondaryFixed}55`,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: `${COLORS.secondaryFixedDim}66`,
  },
  permisoText: {
    color: COLORS.secondary,
  },

  // Lista
  listContainer: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    ...Platform.select({
      ios: { shadowColor: COLORS.onSurface, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 24 },
      android: { elevation: 3 },
    }),
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 4,
  },
  countBadge: {
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    minWidth: 28,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  countText: {
    color: COLORS.onSecondary,
    fontSize: 12,
  },
  flatListContent: {
    gap: 0,
  },
  separator: {
    height: 10,
  },
  claseCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  claseInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  claseIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${COLORS.primaryFixed}55`,
    justifyContent: "center",
    alignItems: "center",
  },
  claseTexts: {
    flex: 1,
    gap: 2,
  },
  downloadChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.secondary,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    minWidth: 80,
    justifyContent: "center",
    ...Platform.select({
      ios: { shadowColor: COLORS.secondary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
      android: { elevation: 4 },
    }),
  },
  downloadChipPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  downloadChipDisabled: {
    opacity: 0.4,
  },
  downloadChipText: {
    color: COLORS.onSecondary,
    fontSize: 13,
  },

  // Loading / empty
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },

  // Info card
  infoCard: {
    backgroundColor: `${COLORS.secondaryFixed}33`,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: `${COLORS.secondaryFixedDim}44`,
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
