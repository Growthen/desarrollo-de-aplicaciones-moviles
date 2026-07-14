import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ReportsMenuScreen, ReporteClaseScreen, ReporteEstudianteScreen } from "@/features/reports";

export type ReportsStackParamList = {
  ReportsMenu: undefined;
  ReporteClase: undefined;
  ReporteEstudiante: undefined;
};

const Stack = createNativeStackNavigator<ReportsStackParamList>();

export default function ReportsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="ReportsMenu" component={ReportsMenuScreen} />
      <Stack.Screen name="ReporteClase" component={ReporteClaseScreen} />
      <Stack.Screen name="ReporteEstudiante" component={ReporteEstudianteScreen} />
    </Stack.Navigator>
  );
}
