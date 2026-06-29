import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PadreScreen from "../screens/PadreScreen";
import PadreInciHijoDetail from "../screens/PadreInciHijoDetail";
import PadreDashboard from "../screens/PadreDashboard";
import { InciDetailParams } from "./types/PadreNavigation.types";

export type PadreDashStackParams = {
    PadreDashHome: undefined;
    inciDetail: InciDetailParams;
    padreDashScreen: undefined;
}

const Stack= createNativeStackNavigator<PadreDashStackParams>();

export default function PadreDashStack(){
    return(
        <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade_from_bottom"}}>
            <Stack.Screen name="PadreDashHome" component={PadreScreen}/>
            <Stack.Screen name="inciDetail" component={PadreInciHijoDetail}/>
            <Stack.Screen name="padreDashScreen" component={PadreDashboard}/>
        </Stack.Navigator>
    );
}