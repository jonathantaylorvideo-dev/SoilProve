export interface SpatialCoordinate {
  readonly lat: number;
  readonly lng: number;
  readonly elevation?: number;
  readonly accuracy?: number;
}

export interface SpatialBoundingBox {
  readonly northEast: SpatialCoordinate;
  readonly southWest: SpatialCoordinate;
}