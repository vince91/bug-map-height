import {
  MPPoint,
  MPPositionProviderInterface,
  MPPositionResultInterface,
  OnPositionUpdateListener
} from "@mapsindoors/react-native-maps-indoors-mapbox";

class MyPositionResult implements MPPositionResultInterface {
  point: MPPoint;
  floorIndex: number;
  bearing: number;
  accuracy: number;
  positionProvider: string;

  constructor(point: MPPoint, positionProvider: string) {
    this.point = point;
    this.positionProvider = positionProvider;
    this.floorIndex = 0;
    this.bearing = 0;
    this.accuracy = 0;
  }
}

export class MyPositionProvider implements MPPositionProviderInterface {
  positionUpdateListeners: OnPositionUpdateListener[] = []
  latestPosition?: MyPositionResult;

  addOnPositionUpdateListener(listener: OnPositionUpdateListener) {
    this.positionUpdateListeners.push(listener);
  }

  removeOnPositionUpdateListener(listener: OnPositionUpdateListener) {
    this.positionUpdateListeners.filter(item => item != listener);
  }

  getLatestPosition(): MPPositionResultInterface | undefined {
    return this.latestPosition;
  }

  updatePosition(point: MPPoint) {
    this.latestPosition = new MyPositionResult(point, this.name);
    this.positionUpdateListeners.forEach((listener) => {
      listener(this.latestPosition!);
    });
  }

  get name(): string {
    return "MyPositionProvider";
  }
}
