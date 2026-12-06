import "react-native-gesture-handler";

import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function WebApp() {
  const [AppComponent, setAppComponent] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { LoadSkiaWeb } = await import(
        "@shopify/react-native-skia/lib/module/web"
      );
      await LoadSkiaWeb({
        locateFile: (file) => `/${file}`,
      });
      const module = await import("./RootApp");
      if (!cancelled) {
        setAppComponent(() => module.default);
      }
    }

    load().catch((error) => {
      console.error("Failed to load the web app", error);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!AppComponent) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return <AppComponent />;
}
