export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      active_green_waves: {
        Row: {
          activated_at: string
          activated_by: string | null
          dest_lat: number
          dest_lng: number
          destination_hospital: string
          ended_at: string | null
          id: string
          origin_lat: number
          origin_lng: number
          path: Json
          status: string
        }
        Insert: {
          activated_at?: string
          activated_by?: string | null
          dest_lat: number
          dest_lng: number
          destination_hospital: string
          ended_at?: string | null
          id?: string
          origin_lat: number
          origin_lng: number
          path?: Json
          status?: string
        }
        Update: {
          activated_at?: string
          activated_by?: string | null
          dest_lat?: number
          dest_lng?: number
          destination_hospital?: string
          ended_at?: string | null
          id?: string
          origin_lat?: number
          origin_lng?: number
          path?: Json
          status?: string
        }
        Relationships: []
      }
      congestion_predictions: {
        Row: {
          created_at: string
          id: string
          lat: number
          lng: number
          probability: number
          road_segment: string
          timeframe: string
        }
        Insert: {
          created_at?: string
          id?: string
          lat: number
          lng: number
          probability: number
          road_segment: string
          timeframe: string
        }
        Update: {
          created_at?: string
          id?: string
          lat?: number
          lng?: number
          probability?: number
          road_segment?: string
          timeframe?: string
        }
        Relationships: []
      }
      environmental_metrics: {
        Row: {
          co2_reduction: number
          date: string
          fuel_saved: number
          id: string
        }
        Insert: {
          co2_reduction: number
          date?: string
          fuel_saved: number
          id?: string
        }
        Update: {
          co2_reduction?: number
          date?: string
          fuel_saved?: number
          id?: string
        }
        Relationships: []
      }
      live_metrics: {
        Row: {
          avg_speed: number
          co2_saved_today: number
          congestion_reduction: number
          id: string
          updated_at: string
        }
        Insert: {
          avg_speed?: number
          co2_saved_today?: number
          congestion_reduction?: number
          id?: string
          updated_at?: string
        }
        Update: {
          avg_speed?: number
          co2_saved_today?: number
          congestion_reduction?: number
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      node_edges: {
        Row: {
          id: string
          edge_id: string
          from_node: string
          to_node: string
          road_name: string | null
          lat_start: number
          lng_start: number
          lat_end: number
          lng_end: number
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          edge_id: string
          from_node: string
          to_node: string
          road_name?: string | null
          lat_start: number
          lng_start: number
          lat_end: number
          lng_end: number
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          edge_id?: string
          from_node?: string
          to_node?: string
          road_name?: string | null
          lat_start?: number
          lng_start?: number
          lat_end?: number
          lng_end?: number
          metadata?: Json
          created_at?: string
        }
        Relationships: []
      }
      signal_states: {
        Row: {
          id: string
          intersection_id: string
          green_light_duration_sec: number
          vehicle_throughput_per_min: number
          rl_efficiency_score: number
          agent_stack: string
          updated_at: string
        }
        Insert: {
          id?: string
          intersection_id: string
          green_light_duration_sec: number
          vehicle_throughput_per_min: number
          rl_efficiency_score: number
          agent_stack?: string
          updated_at?: string
        }
        Update: {
          id?: string
          intersection_id?: string
          green_light_duration_sec?: number
          vehicle_throughput_per_min?: number
          rl_efficiency_score?: number
          agent_stack?: string
          updated_at?: string
        }
        Relationships: []
      }
      traffic_predictions: {
        Row: {
          id: string
          road_name: string
          prediction_time: string
          congestion_score: number
          predicted_speed: number
          lat_start: number
          lng_start: number
          lat_end: number
          lng_end: number
          created_at: string
        }
        Insert: {
          id?: string
          road_name: string
          prediction_time: string
          congestion_score: number
          predicted_speed: number
          lat_start: number
          lng_start: number
          lat_end: number
          lng_end: number
          created_at?: string
        }
        Update: {
          id?: string
          road_name?: string
          prediction_time?: string
          congestion_score?: number
          predicted_speed?: number
          lat_start?: number
          lng_start?: number
          lat_end?: number
          lng_end?: number
          created_at?: string
        }
        Relationships: []
      }
      traffic_incidents: {
        Row: {
          id: string
          lat: number
          lng: number
          location: string
          severity: string
          timestamp: string
          type: string
        }
        Insert: {
          id?: string
          lat: number
          lng: number
          location: string
          severity?: string
          timestamp?: string
          type: string
        }
        Update: {
          id?: string
          lat?: number
          lng?: number
          location?: string
          severity?: string
          timestamp?: string
          type?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
