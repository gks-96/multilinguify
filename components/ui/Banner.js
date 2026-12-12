import { StyleSheet, Text, View } from "react-native";
import Card from "./Card";
import IconButton from "./IconButton";

const PASS_AT = 20;

function Banner({ bannerResponse }) {
  if (!bannerResponse) {
    return null;
  }

  const score = Number(bannerResponse.percentageAccuracy) * 100;
  const passed = !bannerResponse.error && score >= PASS_AT;
  const message = passed ? "Good job." : "Not yet. Try again.";

  return (
    <Card cardStyle={[styles.cardStyle, passed ? styles.cardPass : styles.cardFail]}>
      <View style={styles.iconContainer}>
        <IconButton
          size={22}
          color={passed ? "#1B7F4E" : "#C4342D"}
          icon={passed ? "checkmark-circle" : "alert-circle"}
        />
        <Text style={styles.iconContainerText}>{message}</Text>
      </View>
    </Card>
  );
}

export default Banner;

const styles = StyleSheet.create({
  cardStyle: {
    // zIndex: 1,
    // shadowColor: "black",
    // shadowRadius: 6,
  },
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardPass: {
    backgroundColor: "#E5F6EC",
    borderColor: "#1B7F4E",
    borderWidth: 2,
  },
  cardFail: {
    backgroundColor: "#FDECEC",
    borderColor: "#C4342D",
    borderWidth: 2,
  },
  iconContainerText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 14,
    paddingLeft: 6,
  },
});
