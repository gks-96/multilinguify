import "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Authentication from "./screens/AuthenticationScreen";
import { GlobalStyles } from "./constants/colors";
import { StatusBar } from "react-native";
import AuthContextProvider from "./store/auth-context";
import LanguageSelector from "./screens/LanguageSelectorScreen";
import LanguageContextProvider from "./store/language-context";
import CharacterListScreen from "./screens/CharacterListScreen";
import CharacterDetailScreen from "./screens/CharacterDetailScreen";
import IconButton from "./components/ui/IconButton";

const Stack = createStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthContextProvider>
        <LanguageContextProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Authentication"
              screenOptions={{
                headerTintColor: "white",
                headerStyle: {
                  backgroundColor: GlobalStyles.colors.huskyPurple,
                },
              }}
            >
              <Stack.Screen name="Authentication" component={Authentication} />
              <Stack.Screen
                name="languageSelector"
                component={LanguageSelector}
                options={{
                  title: "Choose Your Language",
                  headerLeftLabelVisible: false,
                  headerLeft: null,
                  // headerRight: () => (
                  //   <IconButton
                  //     icon={"exit-outline"}
                  //     size={24}
                  //     onPress={() => alert("This is a button!")}
                  //     color="#fff"
                  //   />
                  // ),
                }}
              />
              <Stack.Screen
                name="characterList"
                component={CharacterListScreen}
                // options={{
                //   headerRight: () => (
                //     <IconButton
                //       icon={"exit-outline"}
                //       size={24}
                //       onPress={() => alert("This is a button!")}
                //       color="#fff"
                //     />
                //   ),
                // }}
              />
              <Stack.Screen
                name="CharacterDetail"
                component={CharacterDetailScreen}
                // options={{
                //   headerRight: () => (
                //     <IconButton
                //       icon={"exit-outline"}
                //       size={24}
                //       onPress={() => alert("This is a button!")}
                //       color="#fff"
                //     />
                //   ),
                // }}
              />
            </Stack.Navigator>
          </NavigationContainer>
          <StatusBar barStyle={"light-content"} />
        </LanguageContextProvider>
      </AuthContextProvider>
    </GestureHandlerRootView>
  );
}
