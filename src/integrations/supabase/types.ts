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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_controls: {
        Row: {
          assistant_enabled: boolean
          daily_cost_cap: number
          estimated_video_cost_per_second: number
          generation_enabled: boolean
          id: number
          max_cost_per_generation: number
          monthly_cost_cap: number
          per_user_monthly_cost_cap: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assistant_enabled?: boolean
          daily_cost_cap?: number
          estimated_video_cost_per_second?: number
          generation_enabled?: boolean
          id?: number
          max_cost_per_generation?: number
          monthly_cost_cap?: number
          per_user_monthly_cost_cap?: number
          updated_at?: string
        }
        Update: {
          assistant_enabled?: boolean
          daily_cost_cap?: number
          estimated_video_cost_per_second?: number
          generation_enabled?: boolean
          id?: number
          max_cost_per_generation?: number
          monthly_cost_cap?: number
          per_user_monthly_cost_cap?: number
          updated_at?: string
        }
        Relationships: []
      }
      assistant_conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      assistant_messages: {
        Row: {
          content: string
          conversation_id: string
          cost_credits: number | null
          created_at: string
          id: string
          input_tokens: number | null
          model: string | null
          output_tokens: number | null
          role: Database["public"]["Enums"]["assistant_message_role"]
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          cost_credits?: number | null
          created_at?: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          role: Database["public"]["Enums"]["assistant_message_role"]
          status?: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          cost_credits?: number | null
          created_at?: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          role?: Database["public"]["Enums"]["assistant_message_role"]
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      autonomous_plan_limits: {
        Row: {
          has_watermark: boolean
          max_duration_seconds: number
          plan_id: string
          price_eur: number
          updated_at: string
          videos_per_month: number
        }
        ComputedFields: never
        Insert: {
          has_watermark: boolean
          max_duration_seconds: number
          plan_id: string
          price_eur: number
          updated_at?: string
          videos_per_month: number
        }
        Update: {
          has_watermark?: boolean
          max_duration_seconds?: number
          plan_id?: string
          price_eur?: number
          updated_at?: string
          videos_per_month?: number
        }
        Relationships: []
      }
      generation_jobs: {
        Row: {
          actual_cost: number | null
          attempts: number
          completed_at: string | null
          created_at: string
          error_message: string | null
          estimated_cost: number
          id: string
          idempotency_key: string
          kind: string
          lease_expires_at: string | null
          model: string | null
          project_id: string
          provider: string | null
          remote_id: string | null
          status: Database["public"]["Enums"]["generation_job_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number | null
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          estimated_cost?: number
          id?: string
          idempotency_key: string
          kind: string
          lease_expires_at?: string | null
          model?: string | null
          project_id: string
          provider?: string | null
          remote_id?: string | null
          status?: Database["public"]["Enums"]["generation_job_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_cost?: number | null
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          estimated_cost?: number
          id?: string
          idempotency_key?: string
          kind?: string
          lease_expires_at?: string | null
          model?: string | null
          project_id?: string
          provider?: string | null
          remote_id?: string | null
          status?: Database["public"]["Enums"]["generation_job_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generation_jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      order_files: {
        Row: {
          created_at: string
          file_name: string
          id: string
          mime_type: string | null
          order_id: string
          size_bytes: number | null
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          mime_type?: string | null
          order_id: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          mime_type?: string | null
          order_id?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_files_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_message: string | null
          client_transfer_declared_at: string | null
          created_at: string
          customer_email: string | null
          delivery_file_path: string | null
          delivery_url: string | null
          id: string
          idea: string
          notes: string | null
          payment_verified_at: string | null
          plan: Database["public"]["Enums"]["order_plan"]
          platform: string
          reference: string
          status: Database["public"]["Enums"]["order_status"]
          style: string
          universe: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          client_transfer_declared_at?: string | null
          created_at?: string
          customer_email?: string | null
          delivery_file_path?: string | null
          delivery_url?: string | null
          id?: string
          idea: string
          notes?: string | null
          payment_verified_at?: string | null
          plan: Database["public"]["Enums"]["order_plan"]
          platform: string
          reference?: string
          status?: Database["public"]["Enums"]["order_status"]
          style: string
          universe: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_message?: string | null
          client_transfer_declared_at?: string | null
          created_at?: string
          customer_email?: string | null
          delivery_file_path?: string | null
          delivery_url?: string | null
          id?: string
          idea?: string
          notes?: string | null
          payment_verified_at?: string | null
          plan?: Database["public"]["Enums"]["order_plan"]
          platform?: string
          reference?: string
          status?: Database["public"]["Enums"]["order_status"]
          style?: string
          universe?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          bank_name: string | null
          beneficiary: string | null
          bic: string | null
          iban: string | null
          id: number
          instructions: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_name?: string | null
          beneficiary?: string | null
          bic?: string | null
          iban?: string | null
          id?: number
          instructions?: string | null
          updated_at?: string
        }
        Update: {
          bank_name?: string | null
          beneficiary?: string | null
          bic?: string | null
          iban?: string | null
          id?: number
          instructions?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_media: {
        Row: {
          created_at: string
          duration_seconds: number | null
          file_name: string
          id: string
          license_note: string | null
          mime_type: string
          project_id: string
          size_bytes: number
          source: string
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          file_name: string
          id?: string
          license_note?: string | null
          mime_type: string
          project_id: string
          size_bytes: number
          source?: string
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          file_name?: string
          id?: string
          license_note?: string | null
          mime_type?: string
          project_id?: string
          size_bytes?: number
          source?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_ledger: {
        Row: {
          actual_cost: number | null
          created_at: string
          entry_type: Database["public"]["Enums"]["usage_entry_type"]
          estimated_cost: number
          id: string
          idempotency_key: string
          job_id: string | null
          project_id: string
          user_id: string
          video_delta: number
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number | null
          created_at?: string
          entry_type: Database["public"]["Enums"]["usage_entry_type"]
          estimated_cost?: number
          id?: string
          idempotency_key: string
          job_id?: string | null
          project_id: string
          user_id: string
          video_delta: number
        }
        Update: {
          actual_cost?: number | null
          created_at?: string
          entry_type?: Database["public"]["Enums"]["usage_entry_type"]
          estimated_cost?: number
          id?: string
          idempotency_key?: string
          job_id?: string | null
          project_id?: string
          user_id?: string
          video_delta?: number
        }
        Relationships: [
          {
            foreignKeyName: "usage_ledger_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "generation_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_ledger_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_entitlements: {
        Row: {
          activated_by: string | null
          created_at: string
          period_end: string
          period_start: string
          plan_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated_by?: string | null
          created_at?: string
          period_end?: string
          period_start?: string
          plan_id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_by?: string | null
          created_at?: string
          period_end?: string
          period_start?: string
          plan_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_entitlements_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "autonomous_plan_limits"
            referencedColumns: ["plan_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      video_projects: {
        Row: {
          brief: string
          conversation_id: string
          created_at: string
          duration_seconds: number
          error_message: string | null
          has_watermark: boolean
          id: string
          plan_id: string
          platform: string
          preview_file_path: string | null
          project_type: Database["public"]["Enums"]["video_project_type"]
          render_file_path: string | null
          script: string | null
          status: Database["public"]["Enums"]["video_project_status"]
          storyboard: Json | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brief: string
          conversation_id: string
          created_at?: string
          duration_seconds?: number
          error_message?: string | null
          has_watermark?: boolean
          id?: string
          plan_id?: string
          platform: string
          preview_file_path?: string | null
          project_type: Database["public"]["Enums"]["video_project_type"]
          render_file_path?: string | null
          script?: string | null
          status?: Database["public"]["Enums"]["video_project_status"]
          storyboard?: Json | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brief?: string
          conversation_id?: string
          created_at?: string
          duration_seconds?: number
          error_message?: string | null
          has_watermark?: boolean
          id?: string
          plan_id?: string
          platform?: string
          preview_file_path?: string | null
          project_type?: Database["public"]["Enums"]["video_project_type"]
          render_file_path?: string | null
          script?: string | null
          status?: Database["public"]["Enums"]["video_project_status"]
          storyboard?: Json | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_projects_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_projects_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "autonomous_plan_limits"
            referencedColumns: ["plan_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cancel_project_upload: {
        Args: { _storage_path: string }
        Returns: undefined
      }
      complete_generation_job: {
        Args: { _actual_cost: number; _job_id: string }
        Returns: undefined
      }
      declare_transfer_sent: { Args: { _order_id: string }; Returns: undefined }
      fail_generation_job: {
        Args: { _actual_cost?: number; _error: string; _job_id: string }
        Returns: undefined
      }
      get_my_video_quota: {
        Args: Record<PropertyKey, never>
        Returns: {
          generation_enabled: boolean
          has_watermark: boolean
          max_duration_seconds: number
          period_end: string
          period_start: string
          plan_id: string
          videos_limit: number
          videos_remaining: number
          videos_used: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      prepare_project_upload: {
        Args: {
          _file_name: string
          _mime_type: string
          _project_id: string
          _size_bytes: number
        }
        Returns: string
      }
      reserve_video_generation: {
        Args: { _idempotency_key: string; _project_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
      assistant_message_role: "user" | "assistant"
      generation_job_status:
        | "en_file"
        | "en_traitement"
        | "termine"
        | "erreur"
        | "suspendu"
      order_plan: "starter" | "creator" | "pro"
      order_status:
        | "recue"
        | "paiement_a_verifier"
        | "payee"
        | "en_preparation"
        | "terminee"
      usage_entry_type: "reservation" | "consommation" | "restitution"
      video_project_status:
        | "brouillon"
        | "pret"
        | "en_traitement"
        | "termine"
        | "erreur"
      video_project_type: "text_to_video" | "media_montage"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      assistant_message_role: ["user", "assistant"],
      generation_job_status: [
        "en_file",
        "en_traitement",
        "termine",
        "erreur",
        "suspendu",
      ],
      order_plan: ["starter", "creator", "pro"],
      order_status: [
        "recue",
        "paiement_a_verifier",
        "payee",
        "en_preparation",
        "terminee",
      ],
      usage_entry_type: ["reservation", "consommation", "restitution"],
      video_project_status: [
        "brouillon",
        "pret",
        "en_traitement",
        "termine",
        "erreur",
      ],
      video_project_type: ["text_to_video", "media_montage"],
    },
  },
} as const
