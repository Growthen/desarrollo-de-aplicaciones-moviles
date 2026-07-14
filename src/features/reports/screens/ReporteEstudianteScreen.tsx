import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

import { COLORS, ThemedText } from "@/shared";
import { downloadStudentIncidentReport } from "@/features/reports/services/reportService";
import useAuth from "@/features/auth/hooks/useAuth";
import api from "@/features/auth/services/auth";

type SimpleStudent = {
  id: number;
  name: string;
  studentCode: string;
};

/**
 * ReporteEstudianteScreen
 * Disponible para todos los usuarios autenticados.
 * Permite ingresar el código de un estudiante y descargar/compartir
 * el PDF de sus incidencias, y muestra una lista rápida
 * de estudiantes relevantes según el rol del usuario.
 */
export default function ReporteEstudianteScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();

  const [studentCode, setStudentCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Estados para la lista rápida de estudiantes
  const [relatedStudents, setRelatedStudents] = useState<SimpleStudent[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);

  // Cargar estudiantes relevantes según el rol
  useEffect(() => {
    const loadStudents = async () => {
      if (!user?.role) return;
      try {
        setLoadingList(true);
        if (user.role === "PADRE") {
          const res = await api.get("/api/students/my-children");
          const list = (res.data?.data ?? []).map((s: any) => ({
            id: s.id,
            name: `${s.firstName} ${s.lastName}`,
            studentCode: s.studentCode,
          }));
          setRelatedStudents(list);
        } else if (user.role === "PROFESOR") {
          // Obtener las clases del profesor
          const classesRes = await api.get("/api/classes/my-classes");
          const classes = classesRes.data?.data ?? [];

          // Obtener alumnos de todas las clases en paralelo
          const promises = classes.map((c: any) =>
            api.get(`/api/classes/${c.id}/students`).catch(() => ({ data: { data: [] } }))
          );
          const results = await Promise.all(promises);

          // Agrupar alumnos únicos por código
          const uniqueStudentsMap = new Map<string, SimpleStudent>();
          results.forEach((r: any) => {
            const list = r.data?.data ?? [];
            list.forEach((s: any) => {
              const code = s.studentCode || s.dni;
              if (code) {
                uniqueStudentsMap.set(code, {
                  id: s.id,
                  name: `${s.firstName} ${s.lastName}`,
                  studentCode: code,
                });
              }
            });
          });
          setRelatedStudents(Array.from(uniqueStudentsMap.values()));
        } else if (user.role === "COORDINADOR") {
          // El coordinador ve a todos los estudiantes
          const res = await api.get("/api/students");
          const list = (res.data?.data ?? []).map((s: any) => ({
            id: s.id,
            name: `${s.firstName} ${s.lastName}`,
            studentCode: s.studentCode || s.dni,
          }));
          setRelatedStudents(list.filter((s: any) => s.studentCode));
        }
      } catch (error) {
        console.error("Error cargando estudiantes para reportes:", error);
      } finally {
        setLoadingList(false);
      }
    };

    loadStudents();
  }, [user?.role]);

  // Manejar descarga por código manual
  const handleDownload = async () => {
    const code = studentCode.trim();
    if (!code) {
      Alert.alert("Campo requerido", "Por favor ingresa el código del estudiante.");
      return;
    }

    setLoading(true);
    try {
      await downloadStudentIncidentReport(code);
    } catch (error: any) {
      Alert.alert(
        "Error al generar reporte",
        error?.message ?? "No se pudo descargar el reporte. Intenta nuevamente."
      );
    } finally {
      setLoading(false);
    }
  };

  // Manejar descarga rápida al seleccionar un estudiante de la lista
  const handleDownloadQuick = async (code: string) => {
    if (!code) return;
    setDownloadingCode(code);
    try {
      await downloadStudentIncidentReport(code);
    } catch (error: any) {
      Alert.alert(
        "Error al generar reporte",
        error?.message ?? "No se pudo descargar el reporte. Intenta nuevamente."
      );
    } finally {
      setDownloadingCode(null);
    }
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
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          </Pressable>

          <View style={styles.headerIconBox}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryContainer]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerIconGradient}
            >
              <MaterialIcons name="picture-as-pdf" size={28} color={COLORS.onPrimary} />
            </LinearGradient>
          </View>

          <ThemedText type="brandTitle" style={styles.headerTitle}>
            Reporte de Estudiante
          </ThemedText>
          <ThemedText type="label" color="onSurfaceVariant" style={styles.headerSubtitle}>
            Descarga el reporte PDF de incidencias de un estudiante específico.
          </ThemedText>
        </View>

        {/* Card de búsqueda */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="search" size={20} color={COLORS.primary} />
            <ThemedText type="button" color="primary">
              Buscar por código
            </ThemedText>
          </View>

          <View style={styles.fieldGroup}>
            <ThemedText type="label">Código del Estudiante</ThemedText>
            <View
              style={[
                styles.inputWrapper,
                focusedField === "code" && styles.inputWrapperFocused,
              ]}
            >
              <MaterialIcons
                name="badge"
                size={20}
                color={COLORS.outline}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Ej: C001234567"
                placeholderTextColor={COLORS.outline}
                value={studentCode}
                onChangeText={setStudentCode}
                autoCapitalize="characters"
                autoCorrect={false}
                onFocus={() => setFocusedField("code")}
                onBlur={() => setFocusedField(null)}
              />
              {studentCode.length > 0 && (
                <Pressable
                  onPress={() => setStudentCode("")}
                  style={styles.clearButton}
                  hitSlop={8}
                >
                  <MaterialIcons name="close" size={18} color={COLORS.outline} />
                </Pressable>
              )}
            </View>
          </View>

          <ThemedText type="label" color="onSurfaceVariant" style={styles.hint}>
            Ingresa el código personal del estudiante para generar el reporte completo de sus incidencias registradas.
          </ThemedText>
        </View>

        {/* Botón de descarga manual */}
        <Pressable
          onPress={handleDownload}
          disabled={loading || downloadingCode !== null}
          style={({ pressed }) => [
            pressed && !loading && styles.downloadButtonPressed,
            (loading || downloadingCode !== null) && styles.downloadButtonDisabled,
          ]}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryContainer]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.downloadButton}
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color={COLORS.onPrimary} />
                <ThemedText type="button">Generando reporte...</ThemedText>
              </>
            ) : (
              <>
                <MaterialIcons name="download" size={20} color={COLORS.onPrimary} />
                <ThemedText type="button">Descargar Reporte PDF</ThemedText>
              </>
            )}
          </LinearGradient>
        </Pressable>

        {/* Lista de estudiantes rápidos por rol */}
        {user?.role && (
          <View style={styles.listContainer}>
            <View style={styles.listHeader}>
              <ThemedText type="body" color="onSurface" style={{ fontFamily: "Manrope_700Bold" }}>
                {user.role === "PADRE" ? "Mis Hijos" : user.role === "PROFESOR" ? "Mis Estudiantes" : "Estudiantes"}
              </ThemedText>
              {!loadingList && (
                <View style={styles.countBadge}>
                  <ThemedText type="label" style={styles.countText}>
                    {relatedStudents.length}
                  </ThemedText>
                </View>
              )}
            </View>

            {loadingList ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <ThemedText type="label" color="onSurfaceVariant" style={{ marginTop: 12 }}>
                  Cargando lista...
                </ThemedText>
              </View>
            ) : relatedStudents.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="folder-off" size={44} color={COLORS.outlineVariant} />
                <ThemedText type="body" color="onSurfaceVariant" style={{ marginTop: 12, textAlign: "center" }}>
                  {user.role === "PADRE"
                    ? "No se encontraron hijos asociados."
                    : "No tienes estudiantes asignados."}
                </ThemedText>
              </View>
            ) : (
              <View style={styles.studentsList}>
                {relatedStudents.map((item, index) => {
                  const isDownloading = downloadingCode === item.studentCode;
                  const isDisabled = loading || (downloadingCode !== null && !isDownloading);
                  return (
                    <View key={item.id} style={[styles.studentCard, index > 0 && styles.separatorBorder]}>
                      <View style={styles.studentInfo}>
                        <View style={styles.studentIconBox}>
                          <MaterialIcons name="person" size={22} color={COLORS.primary} />
                        </View>
                        <View style={styles.studentTexts}>
                          <ThemedText type="body" color="onSurface" style={{ fontFamily: "Manrope_700Bold" }} numberOfLines={1}>
                            {item.name}
                          </ThemedText>
                          <ThemedText type="label" color="onSurfaceVariant" numberOfLines={1}>
                            Código: {item.studentCode}
                          </ThemedText>
                        </View>
                      </View>

                      <Pressable
                        onPress={() => handleDownloadQuick(item.studentCode)}
                        disabled={isDisabled}
                        style={({ pressed }) => [
                          styles.downloadChip,
                          pressed && !isDownloading && styles.downloadChipPressed,
                          isDisabled && styles.downloadChipDisabled,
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
                })}
              </View>
            )}
          </View>
        )}

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="info-outline" size={18} color={COLORS.tertiary} />
            <ThemedText type="label" color="onSurfaceVariant" style={styles.infoText}>
              El reporte incluye todas las incidencias del estudiante con fechas, descripciones y el estado de cada una.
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
    backgroundColor: COLORS.primaryFixed,
    opacity: 0.15,
  },
  blobBottomLeft: {
    position: "absolute",
    bottom: -80,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 9999,
    backgroundColor: COLORS.secondaryFixed,
    opacity: 0.12,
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
    marginBottom: 8,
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
      ios: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16 },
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

  // Card
  card: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 20,
    padding: 20,
    gap: 16,
    ...Platform.select({
      ios: { shadowColor: COLORS.onSurface, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 24 },
      android: { elevation: 3 },
    }),
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  // Field
  fieldGroup: {
    gap: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1.5,
    borderColor: COLORS.outlineVariant,
    borderRadius: 14,
  },
  inputWrapperFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  inputIcon: {
    marginLeft: 14,
    width: 24,
    textAlign: "center",
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Manrope_400Regular",
    color: COLORS.onSurface,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  hint: {
    lineHeight: 18,
  },

  // Botón descarga
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 9999,
    gap: 10,
    ...Platform.select({
      ios: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 20 },
      android: { elevation: 6 },
    }),
  },
  downloadButtonPressed: {
    opacity: 0.88,
    transform: [{ translateY: 1 }],
  },
  downloadButtonDisabled: {
    opacity: 0.6,
  },

  // Lista de alumnos / Hijos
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
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    minWidth: 28,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  countText: {
    color: COLORS.onPrimary,
    fontSize: 12,
  },
  studentsList: {
    gap: 0,
  },
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  separatorBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  studentIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: `${COLORS.primaryFixed}44`,
    justifyContent: "center",
    alignItems: "center",
  },
  studentTexts: {
    flex: 1,
    gap: 2,
  },
  downloadChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.secondary,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 70,
    justifyContent: "center",
    ...Platform.select({
      ios: { shadowColor: COLORS.secondary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 5 },
      android: { elevation: 2 },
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
    fontSize: 12,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },

  // Info card
  infoCard: {
    backgroundColor: `${COLORS.tertiaryFixed}33`,
    borderRadius: 16,
    padding: 16,
    gap: 12,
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
