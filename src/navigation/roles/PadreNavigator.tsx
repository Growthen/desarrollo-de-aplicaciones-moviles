import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import PadreHijosStack from "@/features/padre/navigation/PadreHijosStack";
import { ReporteEstudianteScreen } from "@/features/reports";
import ConfigurationNavigator from "../components/ConfigurationNavigator";
import { MaterialIcons } from "@expo/vector-icons";
import PadreDashStack from "@/features/padre/navigation/PadreDashStack";

const Tab = createBottomTabNavigator();

export default function PadreNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="PadreDashboard"
        component={PadreDashStack}
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="calendar-month" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="PadreHijos"
        component={PadreHijosStack}
        options={{
          title: "Hijos",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="PadreReporteEstudiante"
        component={ReporteEstudianteScreen}
        options={{
          title: "Reportes",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="assignment" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Configuration"
        component={ConfigurationNavigator}
        options={{
          title: "Configuración",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
