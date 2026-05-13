/** ST-GNN edge prediction row used by the map overlay and mock forecast. */
export type TrafficPrediction = {
  id: string;
  road_name: string;
  prediction_time: string;
  congestion_score: number;
  predicted_speed: number;
  lat_start: number;
  lng_start: number;
  lat_end: number;
  lng_end: number;
};
