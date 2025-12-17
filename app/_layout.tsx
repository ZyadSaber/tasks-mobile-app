import useAuth from "@/components/auth-provider/hooks/useAuth";
import FullScreenLoader from "@/components/loading-spinner";
import { Stack, useRouter, useSegments } from "expo-router";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AuthProvider from "../components/auth-provider";

function RouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, isLoadingUser } = useAuth()
  const segments = useSegments()

  useEffect(() => {
    const isInAuthGroup = segments[0] === "auth"
    if (!user && !isInAuthGroup && !isLoadingUser) {
      router.replace('/auth')
    } else if (user && isInAuthGroup && !isLoadingUser) {
      router.replace("/")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, segments])

  if (isLoadingUser) {
    return <FullScreenLoader visible />
  }
  return children
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <PaperProvider>
          <SafeAreaProvider>
            <RouteGuard>
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack>
            </RouteGuard>
          </SafeAreaProvider>
        </PaperProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
