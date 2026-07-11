import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import ProfesorStack from "@/features/profesor/navigation/ProfesorStack";
import ProfesorCoursesStack from "@/features/profesor/navigation/ProfesorCoursesStack";
import ConfigurationNavigator from "../components/ConfigurationNavigator";
import ReportsNavigator from "../components/ReportsNavigator";
import { MaterialIcons } from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

export default function ProfesorNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="ProfesorDashboard"
        component={ProfesorStack}
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="calendar-month" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfesorClases"
        component={ProfesorCoursesStack}
        options={{
          title: "Clases",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="school" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfesorReportes"
        component={ReportsNavigator}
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
