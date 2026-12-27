import * as React from "react";
import { Image, StyleSheet, View } from "react-native";

/** Paper grain over blue: felt before it is seen. Never behind reading text, medicines, tables, lists or forms. */
export const Grain = React.memo(function Grain() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden importantForAccessibility="no-hide-descendants">
      <Image source={require("../../../assets/next/grain-light.png")} resizeMode="repeat" style={{ width: "100%", height: "100%" }} />
    </View>
  );
});
