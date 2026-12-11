import { StyleSheet, Text, View } from "react-native";
import AuthenticationForm from "../components/authentication/AuthenticationForm";
import Card from "../components/ui/Card";
import { AuthContext } from "../store/auth-context";
import { APP_STAGE, APP_VERSION } from "../constants/release";
import { GlobalStyles } from "../constants/colors";
import { useContext, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";

function Authentication() {
  const authCtx = useContext(AuthContext);
  const navigation = useNavigation();

  function submitHandler(userDetails) {
    authCtx.validateCredentials(userDetails);
  }

  function cancelHandler() {
    authCtx.resetState();
  }

  useEffect(() => {
    console.log("--", authCtx.authState);
    if (authCtx.authState.isAuthenticated)
      navigation.navigate("languageSelector");
  }, [authCtx]);

  return (
    <View style={styles.authScreen}>
      <View style={styles.badgeWrap}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {APP_STAGE} · {APP_VERSION}
          </Text>
        </View>
      </View>
      <Card title="Welcome to Multilinguify">
        <AuthenticationForm onSubmit={submitHandler} onCancel={cancelHandler} />
      </Card>
    </View>
  );
}

export default Authentication;

const styles = StyleSheet.create({
  authScreen: {
    flex: 1,
    flexDirection: "column",
    marginTop: 120,
  },
  badgeWrap: {
    alignItems: "center",
    marginBottom: 4,
  },
  badge: {
    backgroundColor: GlobalStyles.colors.huskyPurple,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: {
    color: "white",
    fontSize: 14,
    fontWeight: "700",
  },
});
