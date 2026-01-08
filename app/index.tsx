import {Button, NativeEventEmitter, View} from 'react-native';
import MapsIndoors, {
  MapControl,
  MapView,
  MPCameraPosition,
  MPCameraUpdate,
  MPGeometry,
  MPLocation,
  MPMapConfig,
  MPPoint
} from "@mapsindoors/react-native-maps-indoors-mapbox";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {useEffect, useState} from "react";
import {MyPositionProvider} from "@/src/positionProvider";

const position = new MPPoint(31.661569, -7.979266);

export default function MapScreen() {
  const [width, setWidth] = useState<number>();
  const [height, setHeight] = useState<number>();
  const [mapControl, setMapControl] = useState<MapControl | null>(null);


  const load = async () => {
    try {
      const apiKey = process.env.EXPO_PUBLIC_MAPSINDOORS_API_KEY;

      if (!apiKey) {
        console.error("No API key provided");
        return;
      }

      console.log('Loading MapsIndoors...');
      await MapsIndoors.load(apiKey);


      console.log('Creating MapControl...');

      const mapControl = await MapControl.create(new MPMapConfig({
        useDefaultMapsIndoorsStyle: true,
        mapsIndoorsTransitionLevel: 0
      }), NativeEventEmitter);


      console.log('Moving to venue...');
      const venue = (await MapsIndoors.getVenues()).getAll()[0];

      const cameraPosition = MPCameraPosition.create({
        target: venue.position,
        zoom: 14 // set the zoom level to the minimum level to see the venue details
      });

      await mapControl.moveCamera(
        MPCameraUpdate.fromCameraPosition(cameraPosition)
      );

      //Creating the position provider
      let positionProvider = new MyPositionProvider();

      //Assigning the position provider to MapsIndoors
      await MapsIndoors.setPositionProvider(positionProvider);

      await mapControl.showUserPosition(true);

      positionProvider.updatePosition(position);

      console.log('Done!');

      setMapControl(mapControl);

    } catch (e) {
      console.error('Error while loading MapsIndoors:', e);
    }
  };

  // Load MapsIndoors when the app mounts, i.e. the MapView should be ready.
  useEffect(() => {
    load().catch((reason) => {
      console.error('MapsIndoors failed to load:', reason)
    });
  }, []);

  const handleZoomToPosition = () => {
    const location = MPLocation.create({
      id: 'my-location',
      geometryType: MPGeometry.point,
      properties: {
        name: 'My location',
        aliases: [],
        fields: {},
        categories: {
          'My location': 'My location'
        },
        floor: 0,
        floorName: '',
        building: '',
        venue: '',
        type: 'My location',
        description: 'My location',
        externalId: '',
        activeFrom: null,
        activeTo: null,
        imageUrl: null,
        locationType: 'poi',
        bookable: false,
        anchor: position.toJSON()
      },
      geometry: position.toJSON()
    })
    mapControl?.goTo(location);
  }

  return (
    <GestureHandlerRootView style={{flex: 1, backgroundColor: "red"}} onLayout={(event) => {
      const {width, height} = event.nativeEvent.layout;
      setWidth(width);
      setHeight(height);
    }}>
      <View style={{
        position: "absolute", top: 20, left: 20, zIndex: 100,
      }}>
        <Button title="Zoom to position" onPress={handleZoomToPosition}/>
      </View>

      {width && height && <MapView style={{
        width: width,
        height: height,
        flex: 1,
      }}/>}
    </GestureHandlerRootView>

  );
}
