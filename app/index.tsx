import {useEffect, useState} from 'react';
import {NativeEventEmitter, StyleSheet, useWindowDimensions, View} from 'react-native';

import MapsIndoors, {MapControl, MapView, MPMapConfig, MPVenue} from '@mapsindoors/react-native-maps-indoors-mapbox';

export function useMapInitialization() {


  useEffect(() => {

    const apiKey = process.env.EXPO_PUBLIC_MAPSINDOORS_API_KEY;

    MapsIndoors.load(apiKey!)
      .then(async () => {
        // Create the MapControl. Which will be using the MapView of the component.
        const mapControlInstance = await MapControl.create(
          new MPMapConfig({
            useDefaultMapsIndoorsStyle: true,
            showUserPosition: true
          }),
          NativeEventEmitter
        );

        // Get a venue and move the camera to it.
        const venue: MPVenue = (await MapsIndoors.getVenues()).getAll()[0];
        await mapControlInstance.goTo(venue);

        mapControlInstance.showUserPosition(true);

      })
      .catch(e => {
        console.log('MapsIndoors load error:', e);
      });

  }, []);

}


export default function ResortMapScreenContent({mapId}: Readonly<{ mapId: string }>) {
  const [height, setHeight] = useState<number | null>(null);

  useMapInitialization();

  const dimensions = useWindowDimensions();

  return (
    <View style={styles.container}>
      <View
        style={styles.mapContainer}
        onLayout={layout => {
          setHeight(layout.nativeEvent.layout.height);
        }}
      >
        <View
          style={styles.mapContainer}
        />
        {height !== null && (
          <MapView
            style={{
              width: dimensions.width,
              height: height
            }}
          />

        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
  },
});
