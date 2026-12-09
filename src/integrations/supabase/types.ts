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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_actions: {
        Row: {
          action: string
          admin_id: string
          booking_id: string | null
          created_at: string
          id: string
          notes: string
          target_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          booking_id?: string | null
          created_at?: string
          id?: string
          notes?: string
          target_id?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          notes?: string
          target_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_actions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_access: {
        Row: {
          booking_id: string
          otp_attempts: number
          otp_expires_at: string | null
          otp_hash: string | null
          otp_sent_at: string | null
          phone: string | null
          token_hash: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          otp_attempts?: number
          otp_expires_at?: string | null
          otp_hash?: string | null
          otp_sent_at?: string | null
          phone?: string | null
          token_hash: string
          verified_at?: string | null
        }
        Update: {
          booking_id?: string
          otp_attempts?: number
          otp_expires_at?: string | null
          otp_hash?: string | null
          otp_sent_at?: string | null
          phone?: string | null
          token_hash?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_access_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_events: {
        Row: {
          actor: string
          booking_id: string
          created_at: string
          detail: NonNullable<Json>
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          actor: string
          booking_id: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
          kind: string
        }
        Update: {
          actor?: string
          booking_id?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_payments: {
        Row: {
          amount_ngwee: number
          booking_id: string
          commission_ngwee: number
          created_at: string
          gateway_fee_ngwee: number | null
          id: string
          partner_ngwee: number
          provider: string | null
          status: string
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_ngwee: number
          booking_id: string
          commission_ngwee: number
          created_at?: string
          gateway_fee_ngwee?: number | null
          id?: string
          partner_ngwee: number
          provider?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_ngwee?: number
          booking_id?: string
          commission_ngwee?: number
          created_at?: string
          gateway_fee_ngwee?: number | null
          id?: string
          partner_ngwee?: number
          provider?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_proposals: {
        Row: {
          amount_ngwee: number
          booking_id: string
          created_at: string
          deadline_at: string
          id: string
          message: string
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_ngwee: number
          booking_id: string
          created_at?: string
          deadline_at: string
          id?: string
          message: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          amount_ngwee?: number
          booking_id?: string
          created_at?: string
          deadline_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_proposals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          advertiser_email: string
          advertiser_id: string | null
          advertiser_name: string
          advertiser_terms_version: number
          amount_ngwee: number
          approved_materials_version: number | null
          business_name: string
          campaign_name: string
          caption: string
          completed_at: string | null
          created_at: string
          deadline_at: string | null
          files: NonNullable<Json>
          id: string
          instructions: string
          lifecycle: string
          links: NonNullable<Json>
          materials_complete: boolean
          materials_version: number
          notes: string
          objective: string
          owner_id: string
          owner_terms_version: number | null
          package_id: string
          package_name: string
          proof_file: string | null
          proof_url: string | null
          published_at: string | null
          publishing_date: string
          publishing_time: string
          reference: string
          reminder_sent: boolean
          revision_message: string
          service_snapshot: NonNullable<Json>
          status: string
          store_id: string
          submission_key: string | null
          terms_version: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advertiser_email?: string
          advertiser_id?: string | null
          advertiser_name?: string
          advertiser_terms_version?: number
          amount_ngwee: number
          approved_materials_version?: number | null
          business_name?: string
          campaign_name: string
          caption?: string
          completed_at?: string | null
          created_at?: string
          deadline_at?: string | null
          files?: NonNullable<Json>
          id?: string
          instructions?: string
          lifecycle?: string
          links?: NonNullable<Json>
          materials_complete?: boolean
          materials_version?: number
          notes?: string
          objective?: string
          owner_id: string
          owner_terms_version?: number | null
          package_id: string
          package_name: string
          proof_file?: string | null
          proof_url?: string | null
          published_at?: string | null
          publishing_date: string
          publishing_time?: string
          reference: string
          reminder_sent?: boolean
          revision_message?: string
          service_snapshot?: NonNullable<Json>
          status?: string
          store_id: string
          submission_key?: string | null
          terms_version?: number
          updated_at?: string
        }
        Update: {
          advertiser_email?: string
          advertiser_id?: string | null
          advertiser_name?: string
          advertiser_terms_version?: number
          amount_ngwee?: number
          approved_materials_version?: number | null
          business_name?: string
          campaign_name?: string
          caption?: string
          completed_at?: string | null
          created_at?: string
          deadline_at?: string | null
          files?: NonNullable<Json>
          id?: string
          instructions?: string
          lifecycle?: string
          links?: NonNullable<Json>
          materials_complete?: boolean
          materials_version?: number
          notes?: string
          objective?: string
          owner_id?: string
          owner_terms_version?: number | null
          package_id?: string
          package_name?: string
          proof_file?: string | null
          proof_url?: string | null
          published_at?: string | null
          publishing_date?: string
          publishing_time?: string
          reference?: string
          reminder_sent?: boolean
          revision_message?: string
          service_snapshot?: NonNullable<Json>
          status?: string
          store_id?: string
          submission_key?: string | null
          terms_version?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "store_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          booking_id: string | null
          created_at: string
          id: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_webhook_receipts: {
        Row: {
          created_at: string
          nonce: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          nonce: string
          transaction_id: string
        }
        Update: {
          created_at?: string
          nonce?: string
          transaction_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          bio: string
          created_at: string
          display_name: string
          id: string
          suspended: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          id: string
          suspended?: boolean
        }
        Update: {
          avatar_path?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          id?: string
          suspended?: boolean
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          advertiser_id: string
          amount_ngwee: number | null
          booking_id: string
          created_at: string
          decision: string
          files: NonNullable<Json>
          id: string
          reason: string
          refunded_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advertiser_id: string
          amount_ngwee?: number | null
          booking_id: string
          created_at?: string
          decision?: string
          files?: NonNullable<Json>
          id?: string
          reason: string
          refunded_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          advertiser_id?: string
          amount_ngwee?: number | null
          booking_id?: string
          created_at?: string
          decision?: string
          files?: NonNullable<Json>
          id?: string
          reason?: string
          refunded_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_requests_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      store_packages: {
        Row: {
          conditions: string
          description: string
          duration: string
          format: string
          id: string
          price: number
          requirements: string
          slots: number
          sort: number
          store_id: string
        }
        ComputedFields: never
        Insert: {
          conditions?: string
          description?: string
          duration?: string
          format: string
          id?: string
          price: number
          requirements?: string
          slots?: number
          sort?: number
          store_id: string
        }
        Update: {
          conditions?: string
          description?: string
          duration?: string
          format?: string
          id?: string
          price?: number
          requirements?: string
          slots?: number
          sort?: number
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_packages_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          audience: string
          category: string
          cover_path: string | null
          created_at: string
          description: string
          followers: number | null
          id: string
          market: string
          name: string
          owner_id: string
          profile_path: string | null
          public_contact: string
          published: boolean
          slug: string
          socials: NonNullable<Json>
          terms: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          category?: string
          cover_path?: string | null
          created_at?: string
          description?: string
          followers?: number | null
          id?: string
          market?: string
          name: string
          owner_id: string
          profile_path?: string | null
          public_contact?: string
          published?: boolean
          slug: string
          socials?: NonNullable<Json>
          terms?: string
          updated_at?: string
        }
        Update: {
          audience?: string
          category?: string
          cover_path?: string | null
          created_at?: string
          description?: string
          followers?: number | null
          id?: string
          market?: string
          name?: string
          owner_id?: string
          profile_path?: string | null
          public_contact?: string
          published?: boolean
          slug?: string
          socials?: NonNullable<Json>
          terms?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      admin_launch_action: {
        Args: {
          _action: string
          _admin: string
          _notes: string
          _target: string
        }
        Returns: undefined
      }
      can_read_booking: { Args: { _id: string }; Returns: boolean }
      claim_booking_payment: {
        Args: { _id: string }
        Returns: {
          amount_ngwee: number
          booking_id: string
          commission_ngwee: number
          created_at: string
          gateway_fee_ngwee: number | null
          id: string
          partner_ngwee: number
          provider: string | null
          status: string
          transaction_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "booking_payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dashboard_totals: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: Json
      }
      enroll_account: {
        Args: { _name?: string; _role: Database["public"]["Enums"]["app_role"] }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      launch_deadline_check: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_booking_proof: {
        Args: { _file: string; _id: string; _owner: string; _url: string }
        Returns: undefined
      }
      record_booking_payment: {
        Args: {
          _amount: number
          _fee: number
          _nonce?: string
          _payment: string
          _provider: string
          _status: string
          _transaction: string
        }
        Returns: undefined
      }
      review_booking: {
        Args: {
          _action: string
          _id: string
          _message: string
          _owner: string
          _version: number
        }
        Returns: undefined
      }
      revise_booking: { Args: { _data: Json; _id: string }; Returns: undefined }
      save_launch_store: {
        Args: { _actor: string; _data: Json; _id: string; _slug: string }
        Returns: string
      }
      store_slug_taken: { Args: { _slug: string }; Returns: boolean }
      submit_guest_booking: {
        Args: {
          _data: Json
          _id: string
          _package: string
          _token_hash: string
        }
        Returns: string
      }
      submit_launch_booking: {
        Args: {
          _actor: string
          _data: Json
          _email: string
          _id: string
          _name: string
          _package: string
        }
        Returns: string
      }
      transition_launch_booking: {
        Args: { _action: string; _actor: string; _data: Json; _id: string }
        Returns: undefined
      }
      verify_booking_phone: {
        Args: { _hash: string; _id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "advertiser" | "page_owner" | "admin"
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
      app_role: ["advertiser", "page_owner", "admin"],
    },
  },
} as const
