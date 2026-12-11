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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string
          created_at: string | null
          description: string
          icon: string
          id: string
          name: string
          points_reward: number | null
          rarity: string | null
          requirements: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description: string
          icon: string
          id?: string
          name: string
          points_reward?: number | null
          rarity?: string | null
          requirements: NonNullable<Json>
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          icon?: string
          id?: string
          name?: string
          points_reward?: number | null
          rarity?: string | null
          requirements?: NonNullable<Json>
        }
        Relationships: []
      }
      admin_action_logs: {
        Row: {
          action_details: NonNullable<Json>
          action_type: string
          admin_id: string
          created_at: string
          id: string
          ip_address: string | null
          target_id: string | null
          target_table: string | null
          target_user_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action_details: NonNullable<Json>
          action_type: string
          admin_id: string
          created_at?: string
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_table?: string | null
          target_user_id?: string | null
          user_agent?: string | null
        }
        Update: {
          action_details?: NonNullable<Json>
          action_type?: string
          admin_id?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_table?: string | null
          target_user_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      admin_approval_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          id: string
          justification: string | null
          rejected_reason: string | null
          requested_account_type: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          justification?: string | null
          rejected_reason?: string | null
          requested_account_type: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          justification?: string | null
          rejected_reason?: string | null
          requested_account_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          account_type: string
          created_at: string
          email: string
          expires_at: string
          id: string
          invitation_token: string
          invited_by: string
          status: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invitation_token?: string
          invited_by: string
          status?: string
          used_at?: string | null
        }
        Update: {
          account_type?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invitation_token?: string
          invited_by?: string
          status?: string
          used_at?: string | null
        }
        Relationships: []
      }
      agreements: {
        Row: {
          accepted_at: string | null
          agreement_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          agreement_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string | null
          agreement_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "agreements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      animals: {
        Row: {
          age_months: number | null
          breed: string
          breeder_id: string
          created_at: string | null
          description: string | null
          gender: string | null
          health_status: string | null
          id: string
          images: string[]
          name: string
          price: number | null
          registration_number: string | null
          species: string
          status: string | null
          updated_at: string | null
          vaccination_status: string | null
          views_count: number | null
          get_animal_with_images: Json | null
        }
        ComputedFields: "get_animal_with_images"
        Insert: {
          age_months?: number | null
          breed: string
          breeder_id: string
          created_at?: string | null
          description?: string | null
          gender?: string | null
          health_status?: string | null
          id?: string
          images?: string[]
          name: string
          price?: number | null
          registration_number?: string | null
          species: string
          status?: string | null
          updated_at?: string | null
          vaccination_status?: string | null
          views_count?: number | null
        }
        Update: {
          age_months?: number | null
          breed?: string
          breeder_id?: string
          created_at?: string | null
          description?: string | null
          gender?: string | null
          health_status?: string | null
          id?: string
          images?: string[]
          name?: string
          price?: number | null
          registration_number?: string | null
          species?: string
          status?: string | null
          updated_at?: string | null
          vaccination_status?: string | null
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "animals_breeder_id_fkey"
            columns: ["breeder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          animal_id: string
          breeder_id: string
          breeder_notes: string | null
          created_at: string | null
          duration_minutes: number | null
          id: string
          notes: string | null
          scheduled_date: string
          status: string | null
          visitor_id: string
          visitor_notes: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          breeder_id: string
          breeder_notes?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          scheduled_date: string
          status?: string | null
          visitor_id: string
          visitor_notes?: string | null
        }
        Update: {
          animal_id?: string
          breeder_id?: string
          breeder_notes?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          scheduled_date?: string
          status?: string | null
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
          {
            foreignKeyName: "appointments_breeder_id_fkey"
            columns: ["breeder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_watchers: {
        Row: {
          auction_id: string
          created_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auction_id: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          auction_id?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "auction_watchers_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      auctions: {
        Row: {
          animal_id: string
          bid_increment: number
          created_at: string
          current_bid: number
          end_time: string
          id: string
          reserve_price: number | null
          seller_id: string
          start_time: string
          starting_price: number
          status: string
          updated_at: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          bid_increment?: number
          created_at?: string
          current_bid?: number
          end_time: string
          id?: string
          reserve_price?: number | null
          seller_id: string
          start_time: string
          starting_price: number
          status?: string
          updated_at?: string
          winner_id?: string | null
        }
        Update: {
          animal_id?: string
          bid_increment?: number
          created_at?: string
          current_bid?: number
          end_time?: string
          id?: string
          reserve_price?: number | null
          seller_id?: string
          start_time?: string
          starting_price?: number
          status?: string
          updated_at?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auctions_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      bids: {
        Row: {
          amount: number
          auction_id: string
          auto_bid_limit: number | null
          bidder_id: string
          created_at: string
          id: string
          is_auto_bid: boolean | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          auction_id: string
          auto_bid_limit?: number | null
          bidder_id: string
          created_at?: string
          id?: string
          is_auto_bid?: boolean | null
          status?: string
        }
        Update: {
          amount?: number
          auction_id?: string
          auto_bid_limit?: number | null
          bidder_id?: string
          created_at?: string
          id?: string
          is_auto_bid?: boolean | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bids_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      breeding_forums: {
        Row: {
          breed_focus: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          is_private: boolean | null
          member_count: number | null
          moderator_ids: string[] | null
          name: string
          post_count: number | null
        }
        ComputedFields: never
        Insert: {
          breed_focus?: string | null
          created_at?: string
          created_by: string
          description: string
          id?: string
          is_private?: boolean | null
          member_count?: number | null
          moderator_ids?: string[] | null
          name: string
          post_count?: number | null
        }
        Update: {
          breed_focus?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          is_private?: boolean | null
          member_count?: number | null
          moderator_ids?: string[] | null
          name?: string
          post_count?: number | null
        }
        Relationships: []
      }
      business_profiles: {
        Row: {
          available_breeds: string[] | null
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_images: string[] | null
          business_logo_url: string | null
          business_name: string
          business_phone: string | null
          business_type: string
          created_at: string | null
          id: string
          is_active: boolean | null
          license_number: string | null
          operating_hours: Json | null
          services_offered: string[] | null
          social_media_links: Json | null
          specializations: string[] | null
          updated_at: string | null
          user_id: string | null
          website_url: string | null
          years_in_business: number | null
        }
        ComputedFields: never
        Insert: {
          available_breeds?: string[] | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_images?: string[] | null
          business_logo_url?: string | null
          business_name: string
          business_phone?: string | null
          business_type: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          license_number?: string | null
          operating_hours?: Json | null
          services_offered?: string[] | null
          social_media_links?: Json | null
          specializations?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          website_url?: string | null
          years_in_business?: number | null
        }
        Update: {
          available_breeds?: string[] | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_images?: string[] | null
          business_logo_url?: string | null
          business_name?: string
          business_phone?: string | null
          business_type?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          license_number?: string | null
          operating_hours?: Json | null
          services_offered?: string[] | null
          social_media_links?: Json | null
          specializations?: string[] | null
          updated_at?: string | null
          user_id?: string | null
          website_url?: string | null
          years_in_business?: number | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          attachments: Json | null
          content: string
          created_at: string | null
          id: string
          is_deleted: boolean | null
          message_type: string | null
          reply_to_id: string | null
          room_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          content: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          message_type?: string | null
          reply_to_id?: string | null
          room_id: string
          sender_id: string
        }
        Update: {
          attachments?: Json | null
          content?: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          message_type?: string | null
          reply_to_id?: string | null
          room_id?: string
          sender_id?: string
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
          {
            foreignKeyName: "chat_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_participants: {
        Row: {
          id: string
          is_active: boolean | null
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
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
          {
            foreignKeyName: "chat_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          group_avatar_url: string | null
          id: string
          max_participants: number | null
          name: string | null
          room_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          group_avatar_url?: string | null
          id?: string
          max_participants?: number | null
          name?: string | null
          room_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          group_avatar_url?: string | null
          id?: string
          max_participants?: number | null
          name?: string | null
          room_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      commission_transactions: {
        Row: {
          commission_amount: number
          commission_percentage: number
          created_at: string | null
          id: string
          net_amount: number
          original_amount: number
          processed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          commission_percentage?: number
          created_at?: string | null
          id?: string
          net_amount: number
          original_amount: number
          processed_at?: string | null
          user_id: string
        }
        Update: {
          commission_amount?: number
          commission_percentage?: number
          created_at?: string | null
          id?: string
          net_amount?: number
          original_amount?: number
          processed_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          likes_count: number | null
          parent_comment_id: string | null
          post_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          likes_count?: number | null
          parent_comment_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          likes_count?: number | null
          parent_comment_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "community_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_likes: {
        Row: {
          created_at: string
          id: string
          target_id: string
          target_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          author_id: string
          avg_completion_rate: number
          avg_watch_seconds: number
          category: string
          comments_count: number | null
          content: string
          content_type: string | null
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          images: string[] | null
          is_featured: boolean | null
          is_pinned: boolean | null
          likes_count: number | null
          shares_count: number | null
          status: string
          tags: string[] | null
          title: string
          total_completes: number
          total_skips: number
          total_watches: number
          updated_at: string
          video_duration: number | null
          video_thumbnail: string | null
          video_url: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          avg_completion_rate?: number
          avg_watch_seconds?: number
          category: string
          comments_count?: number | null
          content: string
          content_type?: string | null
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          is_pinned?: boolean | null
          likes_count?: number | null
          shares_count?: number | null
          status?: string
          tags?: string[] | null
          title: string
          total_completes?: number
          total_skips?: number
          total_watches?: number
          updated_at?: string
          video_duration?: number | null
          video_thumbnail?: string | null
          video_url?: string | null
          visibility?: string
        }
        Update: {
          author_id?: string
          avg_completion_rate?: number
          avg_watch_seconds?: number
          category?: string
          comments_count?: number | null
          content?: string
          content_type?: string | null
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          is_pinned?: boolean | null
          likes_count?: number | null
          shares_count?: number | null
          status?: string
          tags?: string[] | null
          title?: string
          total_completes?: number
          total_skips?: number
          total_watches?: number
          updated_at?: string
          video_duration?: number | null
          video_thumbnail?: string | null
          video_url?: string | null
          visibility?: string
        }
        Relationships: []
      }
      complaints: {
        Row: {
          animal_id: string | null
          assigned_admin_id: string | null
          complainant_id: string
          complaint_type: string
          created_at: string
          description: string
          evidence_files: string[] | null
          id: string
          priority_level: string | null
          resolution_notes: string | null
          resolved_at: string | null
          respondent_id: string
          status: string | null
          subject: string
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          assigned_admin_id?: string | null
          complainant_id: string
          complaint_type: string
          created_at?: string
          description: string
          evidence_files?: string[] | null
          id?: string
          priority_level?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          respondent_id: string
          status?: string | null
          subject: string
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          animal_id?: string | null
          assigned_admin_id?: string | null
          complainant_id?: string
          complaint_type?: string
          created_at?: string
          description?: string
          evidence_files?: string[] | null
          id?: string
          priority_level?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          respondent_id?: string
          status?: string | null
          subject?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "complaints_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      content_interactions: {
        Row: {
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          interaction_type: string
          is_suspicious: boolean
          suspicious_reason: string | null
          user_id: string
          watch_duration: number | null
          watch_percentage: number | null
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          interaction_type: string
          is_suspicious?: boolean
          suspicious_reason?: string | null
          user_id: string
          watch_duration?: number | null
          watch_percentage?: number | null
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          interaction_type?: string
          is_suspicious?: boolean
          suspicious_reason?: string | null
          user_id?: string
          watch_duration?: number | null
          watch_percentage?: number | null
        }
        Relationships: []
      }
      digital_pet_passports: {
        Row: {
          animal_id: string
          birth_date: string | null
          breed_registry_number: string | null
          created_at: string
          current_owner_id: string
          genetic_lineage: Json | null
          id: string
          microchip_number: string | null
          passport_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          birth_date?: string | null
          breed_registry_number?: string | null
          created_at?: string
          current_owner_id: string
          genetic_lineage?: Json | null
          id?: string
          microchip_number?: string | null
          passport_number?: string
          updated_at?: string
        }
        Update: {
          animal_id?: string
          birth_date?: string | null
          breed_registry_number?: string | null
          created_at?: string
          current_owner_id?: string
          genetic_lineage?: Json | null
          id?: string
          microchip_number?: string | null
          passport_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_pet_passports_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      escrow_accounts: {
        Row: {
          amount: number
          auto_release_at: string | null
          buyer_id: string
          commission_amount: number
          created_at: string
          delivery_confirmed_at: string | null
          delivery_expected_at: string | null
          funded_at: string | null
          id: string
          item_id: string | null
          item_type: string
          seller_id: string
          status: string
          transaction_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          auto_release_at?: string | null
          buyer_id: string
          commission_amount: number
          created_at?: string
          delivery_confirmed_at?: string | null
          delivery_expected_at?: string | null
          funded_at?: string | null
          id?: string
          item_id?: string | null
          item_type?: string
          seller_id: string
          status?: string
          transaction_id?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          auto_release_at?: string | null
          buyer_id?: string
          commission_amount?: number
          created_at?: string
          delivery_confirmed_at?: string | null
          delivery_expected_at?: string | null
          funded_at?: string | null
          id?: string
          item_id?: string | null
          item_type?: string
          seller_id?: string
          status?: string
          transaction_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      escrow_confirmations: {
        Row: {
          confirmation_message: string
          confirmation_type: string
          confirmed_by: string
          created_at: string
          escrow_id: string
          id: string
          proof_data: Json | null
        }
        ComputedFields: never
        Insert: {
          confirmation_message: string
          confirmation_type: string
          confirmed_by: string
          created_at?: string
          escrow_id: string
          id?: string
          proof_data?: Json | null
        }
        Update: {
          confirmation_message?: string
          confirmation_type?: string
          confirmed_by?: string
          created_at?: string
          escrow_id?: string
          id?: string
          proof_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "escrow_confirmations_escrow_id_fkey"
            columns: ["escrow_id"]
            isOneToOne: false
            referencedRelation: "escrow_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          base_currency: string
          id: string
          rate: number
          target_currency: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_currency?: string
          id?: string
          rate: number
          target_currency: string
          updated_at?: string | null
        }
        Update: {
          base_currency?: string
          id?: string
          rate?: number
          target_currency?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      forum_memberships: {
        Row: {
          forum_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          forum_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          forum_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_memberships_forum_id_fkey"
            columns: ["forum_id"]
            isOneToOne: false
            referencedRelation: "breeding_forums"
            referencedColumns: ["id"]
          },
        ]
      }
      image_searches: {
        Row: {
          created_at: string | null
          id: string
          image_url: string
          search_query: string | null
          search_results: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          image_url: string
          search_query?: string | null
          search_results?: Json | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image_url?: string
          search_query?: string | null
          search_results?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "image_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          animal_id: string | null
          breeder_id: string
          buyer_id: string
          created_at: string | null
          id: string
          message: string
          responded_at: string | null
          response: string | null
          status: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          animal_id?: string | null
          breeder_id: string
          buyer_id: string
          created_at?: string | null
          id?: string
          message: string
          responded_at?: string | null
          response?: string | null
          status?: string | null
          subject: string
        }
        Update: {
          animal_id?: string | null
          breeder_id?: string
          buyer_id?: string
          created_at?: string | null
          id?: string
          message?: string
          responded_at?: string | null
          response?: string | null
          status?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_breeder_id_fkey"
            columns: ["breeder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          title: string
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          title?: string
          type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          bank_account_last_four: string | null
          bank_account_name: string | null
          bank_name: string | null
          card_brand: string | null
          card_exp_month: number | null
          card_exp_year: number | null
          card_last_four: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          payment_type: string
          paypal_email: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bank_account_last_four?: string | null
          bank_account_name?: string | null
          bank_name?: string | null
          card_brand?: string | null
          card_exp_month?: number | null
          card_exp_year?: number | null
          card_last_four?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          payment_type: string
          paypal_email?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          bank_account_last_four?: string | null
          bank_account_name?: string | null
          bank_name?: string | null
          card_brand?: string | null
          card_exp_month?: number | null
          card_exp_year?: number | null
          card_last_four?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          payment_type?: string
          paypal_email?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      pet_health_records: {
        Row: {
          attachments: string[] | null
          clinic_name: string | null
          created_at: string
          description: string
          id: string
          passport_id: string
          record_date: string
          record_type: string
          verified_by_vet: boolean | null
          veterinarian_name: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: string[] | null
          clinic_name?: string | null
          created_at?: string
          description: string
          id?: string
          passport_id: string
          record_date: string
          record_type: string
          verified_by_vet?: boolean | null
          veterinarian_name?: string | null
        }
        Update: {
          attachments?: string[] | null
          clinic_name?: string | null
          created_at?: string
          description?: string
          id?: string
          passport_id?: string
          record_date?: string
          record_type?: string
          verified_by_vet?: boolean | null
          veterinarian_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pet_health_records_passport_id_fkey"
            columns: ["passport_id"]
            isOneToOne: false
            referencedRelation: "digital_pet_passports"
            referencedColumns: ["id"]
          },
        ]
      }
      pet_ownership_history: {
        Row: {
          id: string
          new_owner_id: string
          passport_id: string
          previous_owner_id: string | null
          sale_price: number | null
          transfer_date: string
          transfer_reason: string | null
          verified_transfer: boolean | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          new_owner_id: string
          passport_id: string
          previous_owner_id?: string | null
          sale_price?: number | null
          transfer_date?: string
          transfer_reason?: string | null
          verified_transfer?: boolean | null
        }
        Update: {
          id?: string
          new_owner_id?: string
          passport_id?: string
          previous_owner_id?: string | null
          sale_price?: number | null
          transfer_date?: string
          transfer_reason?: string | null
          verified_transfer?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "pet_ownership_history_passport_id_fkey"
            columns: ["passport_id"]
            isOneToOne: false
            referencedRelation: "digital_pet_passports"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          post_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          post_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          post_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: []
      }
      post_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          post_id: string
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          post_id: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          post_id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_views: {
        Row: {
          id: string
          profile_id: string
          viewed_at: string | null
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          profile_id: string
          viewed_at?: string | null
          viewer_id?: string | null
        }
        Update: {
          id?: string
          profile_id?: string
          viewed_at?: string | null
          viewer_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string | null
          address: string | null
          banking_details: Json | null
          bio: string | null
          breeding_license_number: string | null
          business_address: string | null
          business_name: string | null
          business_registration_number: string | null
          city: string | null
          country: string | null
          created_at: string | null
          email: string | null
          facility_address: string | null
          full_name: string | null
          id: string
          insurance_policy_number: string | null
          phone: string | null
          preferred_currency: string | null
          profile_image_url: string | null
          specialization: string[] | null
          state: string | null
          submitted_at: string | null
          tax_id: string | null
          updated_at: string | null
          verification_notes: string | null
          verification_status: string | null
          verified_at: string | null
          website_url: string | null
          years_of_experience: number | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          address?: string | null
          banking_details?: Json | null
          bio?: string | null
          breeding_license_number?: string | null
          business_address?: string | null
          business_name?: string | null
          business_registration_number?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          facility_address?: string | null
          full_name?: string | null
          id: string
          insurance_policy_number?: string | null
          phone?: string | null
          preferred_currency?: string | null
          profile_image_url?: string | null
          specialization?: string[] | null
          state?: string | null
          submitted_at?: string | null
          tax_id?: string | null
          updated_at?: string | null
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
          website_url?: string | null
          years_of_experience?: number | null
        }
        Update: {
          account_type?: string | null
          address?: string | null
          banking_details?: Json | null
          bio?: string | null
          breeding_license_number?: string | null
          business_address?: string | null
          business_name?: string | null
          business_registration_number?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          facility_address?: string | null
          full_name?: string | null
          id?: string
          insurance_policy_number?: string | null
          phone?: string | null
          preferred_currency?: string | null
          profile_image_url?: string | null
          specialization?: string[] | null
          state?: string | null
          submitted_at?: string | null
          tax_id?: string | null
          updated_at?: string | null
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
          website_url?: string | null
          years_of_experience?: number | null
        }
        Relationships: []
      }
      ratings_reviews: {
        Row: {
          admin_approved: boolean | null
          animal_id: string | null
          breeder_response: string | null
          breeder_response_date: string | null
          created_at: string
          flagged_inappropriate: boolean | null
          id: string
          is_anonymous: boolean | null
          rating: number
          review_content: string
          review_title: string
          reviewed_user_id: string
          reviewer_id: string
          transaction_id: string | null
          updated_at: string
          verified_purchase: boolean | null
        }
        ComputedFields: never
        Insert: {
          admin_approved?: boolean | null
          animal_id?: string | null
          breeder_response?: string | null
          breeder_response_date?: string | null
          created_at?: string
          flagged_inappropriate?: boolean | null
          id?: string
          is_anonymous?: boolean | null
          rating: number
          review_content: string
          review_title: string
          reviewed_user_id: string
          reviewer_id: string
          transaction_id?: string | null
          updated_at?: string
          verified_purchase?: boolean | null
        }
        Update: {
          admin_approved?: boolean | null
          animal_id?: string | null
          breeder_response?: string | null
          breeder_response_date?: string | null
          created_at?: string
          flagged_inappropriate?: boolean | null
          id?: string
          is_anonymous?: boolean | null
          rating?: number
          review_content?: string
          review_title?: string
          reviewed_user_id?: string
          reviewer_id?: string
          transaction_id?: string | null
          updated_at?: string
          verified_purchase?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "ratings_reviews_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_log: {
        Row: {
          created_at: string | null
          details: Json | null
          event_type: string
          id: string
          ip_address: string | null
          severity: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          details?: Json | null
          event_type: string
          id?: string
          ip_address?: string | null
          severity?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          details?: Json | null
          event_type?: string
          id?: string
          ip_address?: string | null
          severity?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      seen_posts: {
        Row: {
          id: string
          post_id: string
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          post_id: string
          seen_at?: string
          user_id: string
        }
        Update: {
          id?: string
          post_id?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount: number | null
          created_at: string | null
          currency: string | null
          id: string
          next_billing_date: string | null
          paypal_transaction_id: string | null
          status: string | null
          subscription_type: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          next_billing_date?: string | null
          paypal_transaction_id?: string | null
          status?: string | null
          subscription_type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          next_billing_date?: string | null
          paypal_transaction_id?: string | null
          status?: string | null
          subscription_type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suspicious_interactions: {
        Row: {
          content_id: string | null
          content_type: string | null
          created_at: string
          details: Json | null
          id: string
          interaction_type: string | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id?: string | null
          content_type?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          interaction_type?: string | null
          reason: string
          user_id: string
        }
        Update: {
          content_id?: string | null
          content_type?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          interaction_type?: string | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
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
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activities: {
        Row: {
          activity_type: string
          amount: number | null
          created_at: string | null
          description: string
          id: string
          metadata: Json | null
          related_id: string | null
          related_user_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          amount?: number | null
          created_at?: string | null
          description: string
          id?: string
          metadata?: Json | null
          related_id?: string | null
          related_user_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          activity_type?: string
          amount?: number | null
          created_at?: string | null
          description?: string
          id?: string
          metadata?: Json | null
          related_id?: string | null
          related_user_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      user_favorite_breeders: {
        Row: {
          breeder_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          breeder_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          breeder_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          animal_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          animal_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      user_interests: {
        Row: {
          id: string
          interest_category: string
          score: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          interest_category: string
          score?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          interest_category?: string
          score?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_posts: {
        Row: {
          comments_count: number | null
          content: string
          created_at: string | null
          id: string
          image_urls: string[] | null
          likes_count: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comments_count?: number | null
          content: string
          created_at?: string | null
          id?: string
          image_urls?: string[] | null
          likes_count?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          comments_count?: number | null
          content?: string
          created_at?: string | null
          id?: string
          image_urls?: string[] | null
          likes_count?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_rewards: {
        Row: {
          created_at: string | null
          experience_points: number | null
          id: string
          level: number | null
          points: number | null
          total_earned_points: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          experience_points?: number | null
          id?: string
          level?: number | null
          points?: number | null
          total_earned_points?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          experience_points?: number | null
          id?: string
          level?: number | null
          points?: number | null
          total_earned_points?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string | null
          email_notifications: boolean | null
          id: string
          notifications_enabled: boolean | null
          privacy_level: string | null
          push_notifications: boolean | null
          theme: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_notifications?: boolean | null
          id?: string
          notifications_enabled?: boolean | null
          privacy_level?: string | null
          push_notifications?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_notifications?: boolean | null
          id?: string
          notifications_enabled?: boolean | null
          privacy_level?: string | null
          push_notifications?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_verification_status: {
        Row: {
          background_check_status: string | null
          business_verified: boolean | null
          created_at: string
          email_verified: boolean | null
          id: string
          identity_verification_date: string | null
          identity_verified: boolean | null
          phone_verified: boolean | null
          trust_score: number | null
          updated_at: string
          user_id: string
          verification_level: string | null
        }
        ComputedFields: never
        Insert: {
          background_check_status?: string | null
          business_verified?: boolean | null
          created_at?: string
          email_verified?: boolean | null
          id?: string
          identity_verification_date?: string | null
          identity_verified?: boolean | null
          phone_verified?: boolean | null
          trust_score?: number | null
          updated_at?: string
          user_id: string
          verification_level?: string | null
        }
        Update: {
          background_check_status?: string | null
          business_verified?: boolean | null
          created_at?: string
          email_verified?: boolean | null
          id?: string
          identity_verification_date?: string | null
          identity_verified?: boolean | null
          phone_verified?: boolean | null
          trust_score?: number | null
          updated_at?: string
          user_id?: string
          verification_level?: string | null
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
        ComputedFields: never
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
        Relationships: [
          {
            foreignKeyName: "user_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_documents: {
        Row: {
          created_at: string | null
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          updated_at: string | null
          upload_status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          document_type: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          updated_at?: string | null
          upload_status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          updated_at?: string | null
          upload_status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_requests: {
        Row: {
          account_type: string
          admin_notes: string | null
          created_at: string | null
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          submitted_data: Json | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          admin_notes?: string | null
          created_at?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          submitted_data?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_type?: string
          admin_notes?: string | null
          created_at?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          submitted_data?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_audit_logs: {
        Row: {
          action_type: string
          amount: number
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          metadata: Json | null
          new_balance: number
          previous_balance: number
          transaction_reference: string | null
          user_id: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          amount: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          new_balance: number
          previous_balance: number
          transaction_reference?: string | null
          user_id: string
          wallet_id: string
        }
        Update: {
          action_type?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          new_balance?: number
          previous_balance?: number
          transaction_reference?: string | null
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_audit_logs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_audit_logs_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "user_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          id: string
          status: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          id?: string
          status?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          id?: string
          status?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_and_grant_achievements: {
        Args: { user_id_param: string }
        Returns: number
      }
      cleanup_old_seen_posts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_animal_with_images: {
        Args: {
          animal_row: Omit<
            Database["public"]["Tables"]["animals"]["Row"],
            Database["public"]["Tables"]["animals"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      get_auction_bid_history: {
        Args: { auction_id_param: string }
        Returns: Json
      }
      get_auction_details: { Args: { auction_id_param: string }; Returns: Json }
      get_author_affinity: {
        Args: { p_author_id: string; p_user_id: string }
        Returns: number
      }
      get_fyp_content: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          author_avatar: string
          author_id: string
          author_name: string
          author_type: string
          comments_count: number
          content: string
          content_type: string
          created_at: string
          id: string
          images: string[]
          likes_count: number
          shares_count: number
          tags: string[]
          title: string
          video_duration: number
          video_thumbnail: string
          video_url: string
        }[]
      }
      get_public_business_info: {
        Args: { business_id_param: string }
        Returns: {
          available_breeds: string[]
          business_description: string
          business_images: string[]
          business_logo_url: string
          business_name: string
          business_type: string
          created_at: string
          id: string
          is_active: boolean
          services_offered: string[]
          specializations: string[]
          user_id: string
          website_url: string
          years_in_business: number
        }[]
      }
      get_public_business_listings: {
        Args: { business_type_param?: string }
        Returns: {
          available_breeds: string[]
          business_description: string
          business_images: string[]
          business_logo_url: string
          business_name: string
          business_type: string
          created_at: string
          id: string
          services_offered: string[]
          specializations: string[]
          user_id: string
          website_url: string
          years_in_business: number
        }[]
      }
      get_public_profile_info: {
        Args: { user_id_param: string }
        Returns: {
          account_type: string
          bio: string
          created_at: string
          full_name: string
          id: string
          location: string
          profile_image_url: string
          website_url: string
        }[]
      }
      get_public_verification_info: {
        Args: { user_id_param: string }
        Returns: {
          identity_verified: boolean
          verification_level: string
        }[]
      }
      get_unread_count: {
        Args: { room_id_param: string; user_id_param: string }
        Returns: number
      }
      get_user_average_rating: {
        Args: { user_id_param: string }
        Returns: number
      }
      get_user_review_count: {
        Args: { user_id_param: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_animal_views: {
        Args: { p_animal_id: string }
        Returns: undefined
      }
      is_following: {
        Args: { _follower: string; _following: string }
        Returns: boolean
      }
      is_legitimate_admin: { Args: { user_id: string }; Returns: boolean }
      is_master_admin_email: { Args: { _user_id: string }; Returns: boolean }
      is_post_liked: {
        Args: { post_id_param: string; user_id_param: string }
        Returns: boolean
      }
      log_security_event: {
        Args: {
          details_param?: Json
          event_type_param: string
          ip_address_param?: string
          severity_param?: string
          target_user_id_param?: string
          user_agent_param?: string
          user_id_param?: string
        }
        Returns: string
      }
      log_user_activity: {
        Args: {
          p_activity_type: string
          p_amount?: number
          p_description: string
          p_metadata?: Json
          p_related_id?: string
          p_related_user_id?: string
          p_title: string
          p_user_id: string
        }
        Returns: string
      }
      log_wallet_transaction: {
        Args: {
          p_action_type: string
          p_amount: number
          p_created_by?: string
          p_description?: string
          p_metadata?: Json
          p_new_balance: number
          p_previous_balance: number
          p_transaction_reference?: string
          p_user_id: string
          p_wallet_id: string
        }
        Returns: string
      }
      mark_messages_read: {
        Args: { room_id_param: string }
        Returns: undefined
      }
      place_bid: {
        Args: {
          amount_param: number
          auction_id_param: string
          auto_bid_limit_param?: number
          bidder_id_param: string
          is_auto_bid_param?: boolean
        }
        Returns: Json
      }
      user_can_access_chat_room: {
        Args: { room_id_param: string; user_id_param: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "breeder" | "bidder" | "general_user"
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
      app_role: ["admin", "moderator", "breeder", "bidder", "general_user"],
    },
  },
} as const
