export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          points_reward: number
          rarity: string
          requirements: Json
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          icon: string
          id?: string
          name: string
          points_reward?: number
          rarity?: string
          requirements: Json
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          points_reward?: number
          rarity?: string
          requirements?: Json
        }
        Relationships: []
      }
      agreements: {
        Row: {
          agreement_type: string
          created_at: string
          id: string
          ip_address: string | null
          related_animal_id: string | null
          related_bid_id: string | null
          signed_at: string
          user_agent: string | null
          user_id: string
          version: string
        }
        Insert: {
          agreement_type: string
          created_at?: string
          id?: string
          ip_address?: string | null
          related_animal_id?: string | null
          related_bid_id?: string | null
          signed_at?: string
          user_agent?: string | null
          user_id: string
          version?: string
        }
        Update: {
          agreement_type?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          related_animal_id?: string | null
          related_bid_id?: string | null
          signed_at?: string
          user_agent?: string | null
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "agreements_related_animal_id_fkey"
            columns: ["related_animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agreements_related_bid_id_fkey"
            columns: ["related_bid_id"]
            isOneToOne: false
            referencedRelation: "bids"
            referencedColumns: ["id"]
          },
        ]
      }
      animals: {
        Row: {
          age_months: number | null
          breed: string
          breeder_id: string
          created_at: string
          description: string | null
          gender: string | null
          health_status: string | null
          id: string
          images: string[] | null
          name: string
          price: number | null
          registration_number: string | null
          species: string
          status: string
          updated_at: string
          vaccination_status: string | null
          views_count: number
        }
        Insert: {
          age_months?: number | null
          breed: string
          breeder_id: string
          created_at?: string
          description?: string | null
          gender?: string | null
          health_status?: string | null
          id?: string
          images?: string[] | null
          name: string
          price?: number | null
          registration_number?: string | null
          species: string
          status?: string
          updated_at?: string
          vaccination_status?: string | null
          views_count?: number
        }
        Update: {
          age_months?: number | null
          breed?: string
          breeder_id?: string
          created_at?: string
          description?: string | null
          gender?: string | null
          health_status?: string | null
          id?: string
          images?: string[] | null
          name?: string
          price?: number | null
          registration_number?: string | null
          species?: string
          status?: string
          updated_at?: string
          vaccination_status?: string | null
          views_count?: number
        }
        Relationships: []
      }
      appointments: {
        Row: {
          animal_id: string
          breeder_id: string
          breeder_notes: string | null
          created_at: string
          duration_minutes: number
          id: string
          notes: string | null
          scheduled_date: string
          status: string
          updated_at: string
          visitor_id: string
          visitor_notes: string | null
        }
        Insert: {
          animal_id: string
          breeder_id: string
          breeder_notes?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          notes?: string | null
          scheduled_date: string
          status?: string
          updated_at?: string
          visitor_id: string
          visitor_notes?: string | null
        }
        Update: {
          animal_id?: string
          breeder_id?: string
          breeder_notes?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          notes?: string | null
          scheduled_date?: string
          status?: string
          updated_at?: string
          visitor_id?: string
          visitor_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      bidder_profiles: {
        Row: {
          business_address: string | null
          business_license: string | null
          business_name: string
          business_phone: string | null
          category: Database["public"]["Enums"]["bidder_category"]
          created_at: string
          id: string
          tax_id: string | null
          updated_at: string
          user_id: string
          website_url: string | null
          years_in_business: number | null
        }
        Insert: {
          business_address?: string | null
          business_license?: string | null
          business_name: string
          business_phone?: string | null
          category: Database["public"]["Enums"]["bidder_category"]
          created_at?: string
          id?: string
          tax_id?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
          years_in_business?: number | null
        }
        Update: {
          business_address?: string | null
          business_license?: string | null
          business_name?: string
          business_phone?: string | null
          category?: Database["public"]["Enums"]["bidder_category"]
          created_at?: string
          id?: string
          tax_id?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
          years_in_business?: number | null
        }
        Relationships: []
      }
      bids: {
        Row: {
          amount: number
          auction_id: string
          closed_at: string | null
          created_at: string
          id: string
          notes: string | null
          placed_at: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          auction_id: string
          closed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          placed_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          auction_id?: string
          closed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          placed_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      breeder_profiles: {
        Row: {
          bio: string | null
          breeder_status: Database["public"]["Enums"]["breeder_status"]
          business_name: string | null
          created_at: string
          id: string
          license_document_url: string | null
          location: string | null
          registration_number: string | null
          specialties: string[] | null
          updated_at: string
          user_id: string
          verification_requested_at: string | null
          verified_at: string | null
          years_experience: number | null
        }
        Insert: {
          bio?: string | null
          breeder_status?: Database["public"]["Enums"]["breeder_status"]
          business_name?: string | null
          created_at?: string
          id?: string
          license_document_url?: string | null
          location?: string | null
          registration_number?: string | null
          specialties?: string[] | null
          updated_at?: string
          user_id: string
          verification_requested_at?: string | null
          verified_at?: string | null
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          breeder_status?: Database["public"]["Enums"]["breeder_status"]
          business_name?: string | null
          created_at?: string
          id?: string
          license_document_url?: string | null
          location?: string | null
          registration_number?: string | null
          specialties?: string[] | null
          updated_at?: string
          user_id?: string
          verification_requested_at?: string | null
          verified_at?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      business_connections: {
        Row: {
          created_at: string
          id: string
          message: string | null
          recipient_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          recipient_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          recipient_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_connections_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_connections_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_profiles: {
        Row: {
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_name: string
          business_phone: string | null
          business_type: string
          certifications: string[] | null
          cover_image_url: string | null
          created_at: string
          gallery_urls: string[] | null
          id: string
          is_verified: boolean
          license_number: string | null
          logo_url: string | null
          registration_number: string | null
          social_links: Json | null
          specialties: string[] | null
          updated_at: string
          user_id: string
          verification_documents: string[] | null
          website_url: string | null
          years_in_business: number | null
        }
        Insert: {
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name: string
          business_phone?: string | null
          business_type?: string
          certifications?: string[] | null
          cover_image_url?: string | null
          created_at?: string
          gallery_urls?: string[] | null
          id?: string
          is_verified?: boolean
          license_number?: string | null
          logo_url?: string | null
          registration_number?: string | null
          social_links?: Json | null
          specialties?: string[] | null
          updated_at?: string
          user_id: string
          verification_documents?: string[] | null
          website_url?: string | null
          years_in_business?: number | null
        }
        Update: {
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string
          business_phone?: string | null
          business_type?: string
          certifications?: string[] | null
          cover_image_url?: string | null
          created_at?: string
          gallery_urls?: string[] | null
          id?: string
          is_verified?: boolean
          license_number?: string | null
          logo_url?: string | null
          registration_number?: string | null
          social_links?: Json | null
          specialties?: string[] | null
          updated_at?: string
          user_id?: string
          verification_documents?: string[] | null
          website_url?: string | null
          years_in_business?: number | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          file_url: string | null
          id: string
          is_deleted: boolean
          message_type: string
          reply_to_id: string | null
          room_id: string
          sender_id: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          file_url?: string | null
          id?: string
          is_deleted?: boolean
          message_type?: string
          reply_to_id?: string | null
          room_id: string
          sender_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          file_url?: string | null
          id?: string
          is_deleted?: boolean
          message_type?: string
          reply_to_id?: string | null
          room_id?: string
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_participants: {
        Row: {
          id: string
          is_active: boolean
          joined_at: string
          left_at: string | null
          role: string
          room_id: string
          user_id: string
        }
        Insert: {
          id?: string
          is_active?: boolean
          joined_at?: string
          left_at?: string | null
          role?: string
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean
          joined_at?: string
          left_at?: string | null
          role?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_participants_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          max_participants: number | null
          name: string | null
          room_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          max_participants?: number | null
          name?: string | null
          room_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          max_participants?: number | null
          name?: string | null
          room_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      commission_transactions: {
        Row: {
          commission_amount: number
          commission_percentage: number
          created_at: string
          id: string
          net_amount: number
          original_amount: number
          paypal_reference: string | null
          processed_at: string | null
          sale_transaction_id: string | null
          user_id: string
        }
        Insert: {
          commission_amount: number
          commission_percentage?: number
          created_at?: string
          id?: string
          net_amount: number
          original_amount: number
          paypal_reference?: string | null
          processed_at?: string | null
          sale_transaction_id?: string | null
          user_id: string
        }
        Update: {
          commission_amount?: number
          commission_percentage?: number
          created_at?: string
          id?: string
          net_amount?: number
          original_amount?: number
          paypal_reference?: string | null
          processed_at?: string | null
          sale_transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_transactions_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "wallet_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      image_searches: {
        Row: {
          created_at: string
          id: string
          image_url: string
          search_query: string | null
          search_results: Json | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          search_query?: string | null
          search_results?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          search_query?: string | null
          search_results?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          animal_id: string
          breeder_id: string
          buyer_id: string
          created_at: string
          id: string
          message: string
          responded_at: string | null
          response: string | null
          status: string
          subject: string
          updated_at: string
        }
        Insert: {
          animal_id: string
          breeder_id: string
          buyer_id: string
          created_at?: string
          id?: string
          message: string
          responded_at?: string | null
          response?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          animal_id?: string
          breeder_id?: string
          buyer_id?: string
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          response?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      message_read_status: {
        Row: {
          id: string
          message_id: string
          read_at: string
          user_id: string
        }
        Insert: {
          id?: string
          message_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          id?: string
          message_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_read_status_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          related_id: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          related_id?: string | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          related_id?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      password_reset_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token: string
          used: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          token: string
          used?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"]
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"]
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"]
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount: number | null
          created_at: string
          currency: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          next_billing_date: string | null
          paypal_transaction_id: string | null
          plan_type: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          next_billing_date?: string | null
          paypal_transaction_id?: string | null
          plan_type?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          next_billing_date?: string | null
          paypal_transaction_id?: string | null
          plan_type?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          auction_id: string | null
          created_at: string
          currency: string
          description: string | null
          fee_percentage: number | null
          id: string
          processed_at: string | null
          status: string
          stripe_payment_intent_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          auction_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          fee_percentage?: number | null
          id?: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          auction_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          fee_percentage?: number | null
          id?: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_rewards: {
        Row: {
          created_at: string
          experience_points: number
          id: string
          level: number
          points: number
          total_earned_points: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          experience_points?: number
          id?: string
          level?: number
          points?: number
          total_earned_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          experience_points?: number
          id?: string
          level?: number
          points?: number
          total_earned_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          id: string
          role: Database["public"]["Enums"]["account_type"]
          user_id: string
        }
        Insert: {
          assigned_at?: string
          id?: string
          role: Database["public"]["Enums"]["account_type"]
          user_id: string
        }
        Update: {
          assigned_at?: string
          id?: string
          role?: Database["public"]["Enums"]["account_type"]
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          ip_address: unknown | null
          last_activity: string
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          ip_address?: unknown | null
          last_activity?: string
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          ip_address?: unknown | null
          last_activity?: string
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_wallets: {
        Row: {
          balance: number
          created_at: string
          currency: string
          id: string
          subscription_expires_at: string | null
          subscription_status: string | null
          total_commission_paid: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          subscription_expires_at?: string | null
          subscription_status?: string | null
          total_commission_paid?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          id?: string
          subscription_expires_at?: string | null
          subscription_status?: string | null
          total_commission_paid?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          commission_percentage: number | null
          created_at: string
          description: string | null
          id: string
          original_sale_amount: number | null
          paypal_reference: string | null
          processed_at: string | null
          status: string
          stripe_payment_intent_id: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Insert: {
          amount: number
          commission_percentage?: number | null
          created_at?: string
          description?: string | null
          id?: string
          original_sale_amount?: number | null
          paypal_reference?: string | null
          processed_at?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          commission_percentage?: number | null
          created_at?: string
          description?: string | null
          id?: string
          original_sale_amount?: number | null
          paypal_reference?: string | null
          processed_at?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          type?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "user_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_breeder_commission: {
        Args: { sale_amount: number; commission_rate?: number }
        Returns: {
          commission_amount: number
          net_amount: number
        }[]
      }
      cleanup_expired_password_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_password_reset_token: {
        Args: { user_email: string }
        Returns: string
      }
      get_user_account_type: {
        Args: { user_id: string }
        Returns: Database["public"]["Enums"]["account_type"]
      }
      has_role: {
        Args: {
          user_id: string
          check_role: Database["public"]["Enums"]["account_type"]
        }
        Returns: boolean
      }
      validate_password_reset_token: {
        Args: { reset_token: string }
        Returns: string
      }
    }
    Enums: {
      account_type: "general_user" | "bidder" | "breeder"
      bidder_category: "auction_house" | "pet_store" | "distributor" | "other"
      breeder_status: "unregistered" | "registered" | "pending_verification"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_type: ["general_user", "bidder", "breeder"],
      bidder_category: ["auction_house", "pet_store", "distributor", "other"],
      breeder_status: ["unregistered", "registered", "pending_verification"],
    },
  },
} as const
