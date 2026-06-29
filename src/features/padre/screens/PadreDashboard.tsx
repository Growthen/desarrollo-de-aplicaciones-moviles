import { Pressable, Text, View, StyleSheet, ScrollView, StatusBar } from "react-native";
import { COLORS, ThemedText } from "@/shared";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useHijosScreen } from "../hooks/useInfoHijos";
import SelectOptionModal from "../components/selectHijos";
import CardInciHijosHist from "../components/CardInciHijosHist";

import { ObtenerIconxTitulo } from "../services/Incident.service";
import { useState } from "react";


export default function PadreDashboard() {
  const navigator = useNavigation<NativeStackNavigationProp<any>>();

  const [estadoMVisible, setEstadoMVisible] = useState(false);
  const [tipoMVisible, setTipoMVisible] = useState(false);
  const [profMVisible, setProfMVisible] = useState(false);
  const [mesMVisible, setMesMVisible] = useState(false);

  const { hijos, cargandoHijos, modalVisible, setModalVisible, busquedaHijo, setBusquedaHijo, hijoSeleccionado, selectHijo, incidenciasFiltradas,
    cargandoIncidencias, contadores, filtros, setFiltros, resetFiltros, hayFiltrosActivos, profesoresDisponibles, clasesDisponibles,
    mesesDisponibles } = useHijosScreen();



  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      {/* header*/}
      <View style={styles.dashHeader}>
        <View style={styles.dashHeaderRowone}>
          <Pressable style={styles.flechaback} onPress={() => navigator.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color={COLORS.primary} />
          </Pressable>

          <ThemedText type="body"
            style={[styles.dashHeaderTitle, { color: COLORS.primary }]}>
            Dashboard
          </ThemedText>

          <View style={styles.imgIcon}>
            <MaterialIcons name="dashboard" size={18} color={COLORS.primary} />
          </View>
        </View>
      </View>

      {/*subheader hijos*/}
      <View style={styles.Dashfirstcontainer}>
        <View style={styles.hijosTitleRow}>
          <MaterialIcons name="child-care" size={30} color={COLORS.onSurface} />
          <ThemedText type="body" style={[styles.DashfirstHijos, { color: COLORS.onSurface }]}>
            Hijos
          </ThemedText>
        </View>
        {/* pressable hijos*/}
        <Pressable
          style={[styles.selecthijoBTN, { marginLeft: 0, flex: 0, width: "100%" }]}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.selecthijoTexto}>
            {hijoSeleccionado ? `${hijoSeleccionado.firstName} ${hijoSeleccionado.lastName}` : "Seleccione un hijo"}
          </Text>
          <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.primary} />
        </Pressable>
      </View>


      {/* modal hijos*/}
      <SelectOptionModal visible={modalVisible} title="Seleccionar Hijo" items={hijos.map((h) => ({
        id: h.id,
        label: `${h.firstName} ${h.lastName}`,
        subtitle: `Código: ${h.studentCode}`,
        value: h,
      }))} onSelect={(hijo) => selectHijo(hijo)} onClose={() => setModalVisible(false)}
        searchValue={busquedaHijo} onSearchChange={setBusquedaHijo} placeholder="Buscar por nombre o DNI" />

      {/* modal estado*/}
      <SelectOptionModal visible={estadoMVisible} title="Seleccionar Estado"
        items={[
          { id: "TODAS", label: "Todas", value: "TODAS" },
          { id: "LEIDA", label: "Leídas", value: "LEIDA" },
          { id: "NO_LEIDA", label: "No Leídas", value: "NO_LEIDA" },
        ]} onSelect={(val) => {
          setFiltros({ ...filtros, estado: val as "TODAS" | "LEIDA" | "NO_LEIDA" });
          setEstadoMVisible(false);
        }} onClose={() => setEstadoMVisible(false)} />

      {/* modal cate*/}
      <SelectOptionModal visible={tipoMVisible} title="Seleccionar Categoría"
        items={[
          { id: "TODOS", label: "Todos", value: "TODOS" },
          { id: "health-and-safety", label: "Salud / Médica", value: "health-and-safety" },
          { id: "watch-later", label: "Tardanza", value: "watch-later" },
          { id: "block-flipped", label: "Falta / Infracción", value: "block-flipped" },
          { id: "call", label: "Otro / Llamada", value: "call" },
        ]}
        onSelect={(val) => {
          setFiltros({ ...filtros, tipo: val as any });
          setTipoMVisible(false);
        }} onClose={() => setTipoMVisible(false)} />

      {/* modalprof*/}
      <SelectOptionModal visible={profMVisible} title="Seleccionar Profesor"
        items={[
          { id: "todos-prof", label: "Todos", value: null },
          ...profesoresDisponibles.map((prof) => ({
            id: prof,
            label: prof,
            value: prof,
          }))
        ]}
        onSelect={(val) => {
          setFiltros({ ...filtros, profesor: val });
          setProfMVisible(false);
        }} onClose={() => setProfMVisible(false)} placeholder="Buscar Profesor" />

      {/* modal mes*/}
      <SelectOptionModal visible={mesMVisible} title="Seleccionar Mes"
        items={[
          { id: "todos-mes", label: "Todos", value: null },
          ...mesesDisponibles.map((mes) => ({
            id: mes,
            label: mes,
            value: mes,
          }))
        ]}
        onSelect={(val) => {
          setFiltros({ ...filtros, mes: val });
          setMesMVisible(false);
        }} onClose={() => setMesMVisible(false)} />

      {/*cont */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* 3 cuadros de incidencias */}
        <View style={styles.cardsContainer}>
          <View style={[styles.cardContador, { backgroundColor: COLORS.surfaceContainerLow, boxShadow: '0px 1px 4px rgba(243, 238, 236, 1)' }]}>
            <ThemedText type="brandSubtitle" style={styles.cardNumero}>{contadores?.total || 0}</ThemedText>
            <ThemedText type="label" style={styles.cardLabel}>Totales</ThemedText>
          </View>

          <View style={[styles.cardContador, { backgroundColor: COLORS.primaryContainer }]}>
            <ThemedText type="brandSubtitle" style={[styles.cardNumero, { color: "#ffffffff" }]}>{contadores?.noLeidas || 0}</ThemedText>
            <ThemedText type="label" style={[styles.cardLabel, { color: "#ffffffff" }]}>No leídas</ThemedText>
          </View>

          <View style={[styles.cardContador, { backgroundColor: COLORS.tertiaryContainer }]}>
            <ThemedText type="brandSubtitle" style={[styles.cardNumero, { color: "#ffffffff" }]}>{contadores?.leidas || 0}</ThemedText>
            <ThemedText type="label" style={[styles.cardLabel, { color: "#ffffffff" }]}>Leídas</ThemedText>
          </View>


        </View>

        {/* separador*/}
        <View style={styles.separator} />

        {/* filtros*/}
        <View style={styles.filtersSection}>
          <View style={styles.filtersHeader}>
            <View style={styles.rowAlign}>
              <MaterialIcons name="filter-list" size={22} color={COLORS.primary} />
              <ThemedText type="body" style={[styles.filtersTitle, { color: COLORS.primary }]}>
                Filtros
              </ThemedText>
            </View>
            {hayFiltrosActivos && (
              <Pressable onPress={resetFiltros} style={styles.clearFilterBtn}>
                <ThemedText type="link" style={styles.clearFilterText}>
                  Limpiar Filtros
                </ThemedText>
              </Pressable>
            )}
          </View>

          {/* filtro estado*/}
          <View style={styles.filterRow}>
            <ThemedText type="label" style={styles.filterRowLabel}>Estado</ThemedText>
            <Pressable style={styles.selecthijoBTN} onPress={() => setEstadoMVisible(true)}>
              <ThemedText type="body" style={styles.selecthijoTexto}>
                {filtros.estado === "TODAS" ? "Todas" : filtros.estado === "LEIDA" ? "Leídas" : "No Leídas"}
              </ThemedText>
              <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.primary} />
            </Pressable>
          </View>

          {/* filtro cate*/}
          <View style={styles.filterRow}>
            <ThemedText type="label" style={styles.filterRowLabel}>Categoría</ThemedText>
            <Pressable style={styles.selecthijoBTN} onPress={() => setTipoMVisible(true)}>
              <ThemedText type="body" style={styles.selecthijoTexto}>
                {filtros.tipo === "TODOS" ? "Todos" :
                  filtros.tipo === "health-and-safety" ? "Salud" :
                    filtros.tipo === "watch-later" ? "Tardanza" :
                      filtros.tipo === "block-flipped" ? "Falta" : "Otro"}
              </ThemedText>
              <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.primary} />
            </Pressable>
          </View>

          {/*iltro prof*/}
          <View style={styles.filterRow}>
            <ThemedText type="label" style={styles.filterRowLabel}>Profesor</ThemedText>
            <Pressable style={styles.selecthijoBTN} onPress={() => setProfMVisible(true)}>
              <ThemedText type="body" style={styles.selecthijoTexto}>
                {filtros.profesor || "Todos"}
              </ThemedText>
              <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.primary} />
            </Pressable>
          </View>

          {/* filtro mes */}
          <View style={styles.filterRow}>
            <ThemedText type="label" style={styles.filterRowLabel}>Mes</ThemedText>
            <Pressable style={styles.selecthijoBTN} onPress={() => setMesMVisible(true)}>
              <ThemedText type="body" style={styles.selecthijoTexto}>
                {filtros.mes || "Todos"}
              </ThemedText>
              <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.primary} />
            </Pressable>
          </View>
        </View>

        {/* separador*/}
        <View style={styles.separator} />

        {/*incidencias*/}
        <View style={styles.historyContainer}>
          {cargandoIncidencias ? (
            <ThemedText type="body" style={styles.centerText}>Cargando incidencias.</ThemedText>
          ) : !hijoSeleccionado ? (
            <ThemedText type="body" style={styles.centerText}>Selecciona un hijo para ver sus incidencias.</ThemedText>
          ) : incidenciasFiltradas.length === 0 ? (
            <ThemedText type="body" style={styles.centerText}>No hay incidencias que coincidan con los filtros.</ThemedText>
          ) : (
            incidenciasFiltradas.map((inci) => {
              const iconInfo = ObtenerIconxTitulo(inci.title);
              return (
                <CardInciHijosHist
                  key={inci.id}
                  id={inci.id}
                  icon={iconInfo.icon}
                  iconbgcolor={iconInfo.iconbgcolor}
                  iconcolor={iconInfo.iconcolor}
                  titulo={inci.title}
                  fecha={new Date(inci.incidentDate).toLocaleDateString("es-PE")}
                  profesor={inci.teacherName}
                  descripcion={inci.description}
                  estado={inci.status}
                  onEstadoCambiado={async (id, nuevoEstado) => {
                    console.log(`Marcando incidencia ${id} como ${nuevoEstado}`);
                  }}
                  onPress={() => {
                    // noyano
                  }} />
              );
            })
          )}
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
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 23,
    paddingBottom: 48,
  },


  dashHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    height: 64,
  },

  dashHeaderRowone: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  flechaback: {
    padding: 8,
    borderRadius: 999,
    backgroundColor: "rgba(228, 190, 178, 0.2)",
    marginRight: 25,
  },
  dashHeaderTitle: {
    fontFamily: "PlusJakartaSans_700ExtraBold",
    fontSize: 20,
    fontWeight: "700",
    flexWrap: "wrap",
  },
  imgIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",

  },

  selecthijoBTN: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainerHigh,
    flex: 1,
    justifyContent: "space-between",
    marginLeft: 10,
  },
  selecthijoTexto: {
    fontSize: 14,
    fontFamily: "Manrope_500Medium",
    color: COLORS.onSurface,
  },



  Dashfirstcontainer: {
    //flex: 1,
    flexDirection: 'column',
    marginBottom: 2,
    paddingHorizontal: 22,
    marginVertical: 12,
    gap: 4,
  },
  hijosTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  DashfirstHijos: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 20,
    fontWeight: "700",
  },


  cardsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  cardContador: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    //boxShadow: 
  },
  cardNumero: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    marginBottom: 2,
    color: COLORS.onSurface,
  },
  cardLabel: {
    fontSize: 11,
    fontFamily: "Manrope_700Bold",
    color: COLORS.onSurfaceVariant,
  },





  rowAlign: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  separator: {
    height: 1.5,
    backgroundColor: "rgba(167, 51, 0, 0.15)",
    marginVertical: 18,
    borderRadius: 999,
  },
  filtersSection: {
    gap: 12,
  },
  filtersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  filtersTitle: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700ExtraBold",
  },
  clearFilterBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearFilterText: {
    fontSize: 13,
  },
  chipsScroll: {
    gap: 16,
    paddingBottom: 4,
  },
  filterGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterGroupLabel: {
    fontSize: 12,
    fontFamily: "Manrope_700Bold",
    color: COLORS.onSurfaceVariant,
    marginRight: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainerHigh,
  },
  chipActive: {
    backgroundColor: COLORS.primaryContainer,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Manrope_500Medium",
    color: COLORS.onSurfaceVariant,
  },
  chipTextActive: {
    color: COLORS.primary,
    fontFamily: "Manrope_700Bold",
  },
  dropdownFiltersRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  dropdownChipsScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  historyContainer: {
    marginTop: 16,
    gap: 8,
  },
  centerText: {
    textAlign: "center",
    fontStyle: "italic",
    color: COLORS.onSurfaceVariant,
    paddingVertical: 20,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  filterRowLabel: {
    fontSize: 14,
    fontFamily: "Manrope_700Bold",
    color: COLORS.onSurfaceVariant,
    width: 80,
  },


})