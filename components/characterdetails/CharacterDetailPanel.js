import { StyleSheet, Text, View } from "react-native";
import IconButton from "../ui/IconButton";
import { GlobalStyles } from "../../constants/colors";
import StrokeCanvas from "./StrokeCanvas";

function CharacterDetailPanel({ onNextPress, onPrevPress, char, lesson }) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <IconButton
          icon="arrow-back-circle"
          onPress={onPrevPress}
          color={GlobalStyles.colors.huskyPurple}
        ></IconButton>
      </View>
      <View style={[styles.main, lesson ? styles.mainPlay : null]}>
        {lesson ? (
          <View style={styles.playHost}>
            <StrokeCanvas lesson={lesson} />
          </View>
        ) : (
          <Text style={styles.text}>{char}</Text>
        )}
      </View>
      <View style={styles.right}>
        <IconButton
          icon="arrow-forward-circle"
          onPress={onNextPress}
          color={GlobalStyles.colors.huskyPurple}
        ></IconButton>
      </View>
    </View>
  );
}

export default CharacterDetailPanel;

const styles = StyleSheet.create({
  container: {
    marginBottom: 4,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderColor: GlobalStyles.colors.huskyPurple,
    borderWidth: 2,
    borderRadius: 6,
  },
  left: {
    flex: 1,
    // backgroundColor: "red",
  },
  right: {
    flex: 1,
    // backgroundColor: "blue",
    flexDirection: "row-reverse",
  },
  main: {
    flex: 3,
    alignItems: "stretch",
  },
  mainPlay: {
    alignSelf: "stretch",
    overflow: "hidden",
  },
  playHost: {
    flex: 1,
  },
  text: {
    fontSize: 200,
    textAlign: "center",
  },
});
