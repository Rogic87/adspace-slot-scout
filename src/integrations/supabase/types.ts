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
          detail: Json
          id: string
          kind: string
        }
        Insert: {
          actor: string
          booking_id: string
          created_at?: string
          detail?: Json
          id?: string
          kind: string
        }
        Update: {
          actor?: string
          booking_id?: string
          created_at?: string
          detail?: Json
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
      bookings: {
        Row: {
          advertiser_terms_version: number
          amount_ngwee: number
          approved_materials_version: number | null
          campaign_name: string
          caption: string
          created_at: string
          files: Json
          id: string
          instructions: string
          links: Json
          materials_complete: boolean
          materials_version: number
          notes: string
          owner_id: string
          owner_terms_version: number | null
          package_id: string
          package_name: string
          proof_file: string | null
          proof_url: string | null
          publishing_date: string
          reference: string
          revision_message: string
          status: string
          store_id: string
          terms_version: number
          updated_at: string
        }
        Insert: {
          advertiser_terms_version?: number
          amount_ngwee: number
          approved_materials_version?: number | null
          campaign_name: string
          caption?: string
          created_at?: string
          files?: Json
          id?: string
          instructions?: string
          links?: Json
          materials_complete?: boolean
          materials_version?: number
          notes?: string
          owner_id: string
          owner_terms_version?: number | null
          package_id: string
          package_name: string
          proof_file?: string | null
          proof_url?: string | null
          publishing_date: string
          reference: string
          revision_message?: string
          status?: string
          store_id: string
          terms_version?: number
          updated_at?: string
        }
        Update: {
          advertiser_terms_version?: number
          amount_ngwee?: number
          approved_materials_version?: number | null
          campaign_name?: string
          caption?: string
          created_at?: string
          files?: Json
          id?: string
          instructions?: string
          links?: Json
          materials_complete?: boolean
          materials_version?: number
          notes?: string
          owner_id?: string
          owner_terms_version?: number | null
          package_id?: string
          package_name?: string
          proof_file?: string | null
          proof_url?: string | null
          publishing_date?: string
          reference?: string
          revision_message?: string
          status?: string
          store_id?: string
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
      payment_webhook_receipts: {
        Row: {
          created_at: string
          nonce: string
          transaction_id: string
        }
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
      store_packages: {
        Row: {
          description: string
          format: string
          id: string
          price: number
          requirements: string
          slots: number
          sort: number
          store_id: string
        }
        Insert: {
          description?: string
          format: string
          id?: string
          price: number
          requirements?: string
          slots?: number
          sort?: number
          store_id: string
        }
        Update: {
          description?: string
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
          created_at: string
          description: string
          id: string
          market: string
          name: string
          owner_id: string
          published: boolean
          slug: string
          socials: Json
          updated_at: string
        }
        Insert: {
          audience?: string
          category?: string
          created_at?: string
          description?: string
          id?: string
          market?: string
          name: string
          owner_id: string
          published?: boolean
          slug: string
          socials?: Json
          updated_at?: string
        }
        Update: {
          audience?: string
          category?: string
          created_at?: string
          description?: string
          id?: string
          market?: string
          name?: string
          owner_id?: string
          published?: boolean
          slug?: string
          socials?: Json
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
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
      verify_booking_phone: {
        Args: { _hash: string; _id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
