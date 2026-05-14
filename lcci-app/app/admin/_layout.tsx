import { Stack } from "expo-router";

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="sermons" />
      <Stack.Screen name="events" />
      <Stack.Screen name="programs" />
      <Stack.Screen name="tv-radio" />
      <Stack.Screen name="notifications" />
    </Stack>
  );
}
