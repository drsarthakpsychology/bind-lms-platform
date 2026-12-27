import * as React from "react";
import { Pressable, type AccessibilityRole, type AccessibilityState, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useLook } from "./look";
import { ms, OUT, target } from "./tokens";

export type PressProps = {
  onPress?: (e: GestureResponderEvent) => void;
  onHold?: () => void;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  label?: string;
  hint?: string;
  role?: AccessibilityRole;
  state?: AccessibilityState;
  off?: boolean;
  /** How small it gets under the finger. 1 keeps still (a scrim). */
  squeeze?: number;
  testID?: string;
  actions?: { name: string; label: string }[];
  onAction?: (name: string) => void;
};

/** A quick second tap on the same thing is the same tap. */
export const TWICE_MS = 350;

/** Everything that can be pressed. It gives way a little under the finger, and never answers one tap twice. */
export const Press = React.forwardRef<React.ComponentRef<typeof Animated.View>, PressProps>(function Press({ onPress, onHold, children, style, label, hint, role = "button", state, off, squeeze = 0.975, testID, actions, onAction }, ref) {
  const { calm } = useLook();
  const v = useSharedValue(1);
  const last = React.useRef(0);
  const s = useAnimatedStyle(() => ({ transform: [{ scale: v.value }] }));
  const still = calm || squeeze === 1;
  return (
    <Animated.View ref={ref} collapsable={false} style={[s, outer(style)]}>
      <Pressable
        testID={testID}
        disabled={off}
        accessibilityRole={role}
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityState={{ disabled: off, ...state }}
        accessibilityActions={actions}
        onAccessibilityAction={onAction ? (e) => onAction(e.nativeEvent.actionName) : undefined}
        onPressIn={still ? undefined : () => v.set(withTiming(squeeze, { duration: ms.press, easing: OUT }))}
        onPressOut={still ? undefined : () => v.set(withTiming(1, { duration: ms.press + 40, easing: OUT }))}
        onLongPress={onHold}
        delayLongPress={380}
        onPress={
          onPress
            ? (e) => {
                const now = Date.now();
                if (now - last.current >= 0 && now - last.current < TWICE_MS) return;
                last.current = now;
                onPress(e);
              }
            : undefined
        }
        style={[{ minHeight: target, minWidth: target }, inner(style)]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
});

/** Where it stands belongs to the outside, how it looks to the inside (so the whole face can be hit). */
const OUTER = new Set(["flex", "flexGrow", "flexShrink", "flexBasis", "alignSelf", "margin", "marginTop", "marginBottom", "marginLeft", "marginRight", "marginVertical", "marginHorizontal", "position", "top", "left", "right", "bottom", "zIndex", "width", "maxWidth"]);
const flatten = (s: StyleProp<ViewStyle>): ViewStyle => (Array.isArray(s) ? Object.assign({}, ...s.map((x) => flatten(x as StyleProp<ViewStyle>))) : ((s || {}) as ViewStyle));
function outer(s: StyleProp<ViewStyle>): ViewStyle {
  return Object.fromEntries(Object.entries(flatten(s)).filter(([k]) => OUTER.has(k))) as ViewStyle;
}
function inner(s: StyleProp<ViewStyle>): ViewStyle {
  const all = flatten(s);
  const mine = Object.entries(all).filter(([k]) => !OUTER.has(k));
  return Object.fromEntries(all.flex || all.flexGrow ? [...mine, ["flexGrow", 1]] : mine) as ViewStyle;
}
