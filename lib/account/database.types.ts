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
      blocks: {
        Row: {
          blocked: string
          blocker: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked: string
          blocker: string
          created_at?: string
        }
        Update: {
          blocked?: string
          blocker?: string
          created_at?: string
        }
        Relationships: []
      }
      buddies: {
        Row: {
          addressee: string
          created_at: string
          id: number
          requester: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          addressee: string
          created_at?: string
          id?: never
          requester: string
          started_at?: string | null
          status?: string
        }
        Update: {
          addressee?: string
          created_at?: string
          id?: never
          requester?: string
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      cert_tracks: {
        Row: {
          chapters: string[]
          id: string
          minutes: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapters: string[]
          id: string
          minutes?: number
          title: string
          updated_at?: string
        }
        Update: {
          chapters?: string[]
          id?: string
          minutes?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          chapters: number
          code: string
          issued_at: string
          minutes: number
          name: string
          revoked_at: string | null
          track: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapters: number
          code: string
          issued_at?: string
          minutes?: number
          name: string
          revoked_at?: string | null
          track: string
          user_id: string
        }
        Update: {
          chapters?: number
          code?: string
          issued_at?: string
          minutes?: number
          name?: string
          revoked_at?: string | null
          track?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_track_fkey"
            columns: ["track"]
            isOneToOne: false
            referencedRelation: "cert_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_reads: {
        Row: {
          chat_id: string
          last_read: number
          muted: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          last_read?: number
          muted?: boolean
          user_id: string
        }
        Update: {
          chat_id?: string
          last_read?: number
          muted?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_reads_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chats: {
        Row: {
          created_at: string
          group_id: string | null
          id: string
          kind: string
          last_at: string
          user_a: string | null
          user_b: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id?: string | null
          id?: string
          kind: string
          last_at?: string
          user_a?: string | null
          user_b?: string | null
        }
        Update: {
          created_at?: string
          group_id?: string | null
          id?: string
          kind?: string
          last_at?: string
          user_a?: string | null
          user_b?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chats_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: true
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      cheers: {
        Row: {
          created_at: string
          id: number
          kind: string
          receiver: string
          seen: boolean
          sender: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          kind: string
          receiver: string
          seen?: boolean
          sender: string
        }
        Update: {
          created_at?: string
          id?: never
          kind?: string
          receiver?: string
          seen?: boolean
          sender?: string
        }
        Relationships: []
      }
      class_rsvps: {
        Row: {
          answer: string
          at: string
          class_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          at?: string
          class_id: string
          user_id: string
        }
        Update: {
          answer?: string
          at?: string
          class_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_rsvps_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "group_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          addressee: string
          created_at: string
          id: number
          requester: string
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          addressee: string
          created_at?: string
          id?: never
          requester: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          addressee?: string
          created_at?: string
          id?: never
          requester?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: []
      }
      feed_posts: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: number
          kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: never
          kind: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: never
          kind?: string
          user_id?: string
        }
        Relationships: []
      }
      group_classes: {
        Row: {
          about: string
          at: string
          chapter: string | null
          created_at: string
          group_id: string
          host: string | null
          id: string
          link: string
          minutes: number
          recording: string | null
          reminded_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          about?: string
          at: string
          chapter?: string | null
          created_at?: string
          group_id: string
          host?: string | null
          id?: string
          link: string
          minutes?: number
          recording?: string | null
          reminded_at?: string | null
          status?: string
          title: string
        }
        Update: {
          about?: string
          at?: string
          chapter?: string | null
          created_at?: string
          group_id?: string
          host?: string | null
          id?: string
          link?: string
          minutes?: number
          recording?: string | null
          reminded_at?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_classes_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          created_at: string
          group_id: string
          joined_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          joined_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          joined_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_plan_done: {
        Row: {
          done: string[]
          group_id: string
          updated_at: string
          user_id: string
          week: string
        }
        ComputedFields: never
        Insert: {
          done?: string[]
          group_id: string
          updated_at?: string
          user_id: string
          week: string
        }
        Update: {
          done?: string[]
          group_id?: string
          updated_at?: string
          user_id?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_plan_done_group_id_week_fkey"
            columns: ["group_id", "week"]
            isOneToOne: false
            referencedRelation: "group_plans"
            referencedColumns: ["group_id", "week"]
          },
        ]
      }
      group_plans: {
        Row: {
          chapters: string[]
          group_id: string
          note: string
          updated_at: string
          week: string
        }
        ComputedFields: never
        Insert: {
          chapters: string[]
          group_id: string
          note?: string
          updated_at?: string
          week: string
        }
        Update: {
          chapters?: string[]
          group_id?: string
          note?: string
          updated_at?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_plans_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_races: {
        Row: {
          challenger: string
          created_at: string
          id: string
          opponent: string
          status: string
          week: string
        }
        ComputedFields: never
        Insert: {
          challenger: string
          created_at?: string
          id?: string
          opponent: string
          status?: string
          week: string
        }
        Update: {
          challenger?: string
          created_at?: string
          id?: string
          opponent?: string
          status?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_races_challenger_fkey"
            columns: ["challenger"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_races_opponent_fkey"
            columns: ["opponent"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      live_boards: {
        Row: {
          chat_id: string
          created_at: string
          created_by: string | null
          els: NonNullable<Json>
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          created_by?: string | null
          els?: NonNullable<Json>
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          created_by?: string | null
          els?: NonNullable<Json>
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_boards_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          chat_id: string
          created_at: string
          deleted_at: string | null
          id: number
          kind: string
          ref: string | null
          reply_to: number | null
          sender: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          chat_id: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          kind?: string
          ref?: string | null
          reply_to?: number | null
          sender?: string | null
        }
        Update: {
          body?: string
          chat_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          kind?: string
          ref?: string | null
          reply_to?: number | null
          sender?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          actor: string | null
          created_at: string
          id: number
          kind: string
          pushed_at: string | null
          read_at: string | null
          ref: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          created_at?: string
          id?: never
          kind: string
          pushed_at?: string | null
          read_at?: string | null
          ref?: string | null
          user_id: string
        }
        Update: {
          actor?: string | null
          created_at?: string
          id?: never
          kind?: string
          pushed_at?: string | null
          read_at?: string | null
          ref?: string | null
          user_id?: string
        }
        Relationships: []
      }
      peer_mocks: {
        Row: {
          at: string
          created_at: string
          guest: string
          host: string
          id: string
          interviewer: string
          link: string
          minutes: number
          note: string
          reminded_at: string | null
          score: Json | null
          scored_at: string | null
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          at: string
          created_at?: string
          guest: string
          host: string
          id?: string
          interviewer: string
          link: string
          minutes?: number
          note?: string
          reminded_at?: string | null
          score?: Json | null
          scored_at?: string | null
          status?: string
          topic: string
        }
        Update: {
          at?: string
          created_at?: string
          guest?: string
          host?: string
          id?: string
          interviewer?: string
          link?: string
          minutes?: number
          note?: string
          reminded_at?: string | null
          score?: Json | null
          scored_at?: string | null
          status?: string
          topic?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          discoverable: boolean
          display_name: string
          email_news: boolean
          email_plan: boolean
          email_token: string
          email_weekly: boolean
          experience: string | null
          feed_off: string[]
          goal: string | null
          id: string
          invite_code: string | null
          is_public: boolean
          mentor: boolean
          mentor_note: string
          network_at: string | null
          network_card: Json | null
          network_on: boolean
          plan: string
          plan_expires_at: string | null
          public_at: string | null
          public_card: Json | null
          qa_rep: number
          target_role: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discoverable?: boolean
          display_name?: string
          email_news?: boolean
          email_plan?: boolean
          email_token?: string
          email_weekly?: boolean
          experience?: string | null
          feed_off?: string[]
          goal?: string | null
          id: string
          invite_code?: string | null
          is_public?: boolean
          mentor?: boolean
          mentor_note?: string
          network_at?: string | null
          network_card?: Json | null
          network_on?: boolean
          plan?: string
          plan_expires_at?: string | null
          public_at?: string | null
          public_card?: Json | null
          qa_rep?: number
          target_role?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          created_at?: string
          discoverable?: boolean
          display_name?: string
          email_news?: boolean
          email_plan?: boolean
          email_token?: string
          email_weekly?: boolean
          experience?: string | null
          feed_off?: string[]
          goal?: string | null
          id?: string
          invite_code?: string | null
          is_public?: boolean
          mentor?: boolean
          mentor_note?: string
          network_at?: string | null
          network_card?: Json | null
          network_on?: boolean
          plan?: string
          plan_expires_at?: string | null
          public_at?: string | null
          public_card?: Json | null
          qa_rep?: number
          target_role?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      push_subs: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failed: number
          goal: boolean
          goal_sent: string | null
          id: number
          mocks: boolean
          news: boolean
          p256dh: string
          tz: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failed?: number
          goal?: boolean
          goal_sent?: string | null
          id?: never
          mocks?: boolean
          news?: boolean
          p256dh: string
          tz?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failed?: number
          goal?: boolean
          goal_sent?: string | null
          id?: never
          mocks?: boolean
          news?: boolean
          p256dh?: string
          tz?: string
          user_id?: string
        }
        Relationships: []
      }
      qa_answers: {
        Row: {
          author: string | null
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: number
          question_id: number
          score: number
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: never
          question_id: number
          score?: number
        }
        Update: {
          author?: string | null
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: never
          question_id?: number
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "qa_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "qa_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_questions: {
        Row: {
          accepted: number | null
          answers: number
          author: string | null
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: number
          last_at: string
          score: number
          search: unknown
          tags: string[]
          title: string
          views: number
        }
        ComputedFields: never
        Insert: {
          accepted?: number | null
          answers?: number
          author?: string | null
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: never
          last_at?: string
          score?: number
          search?: never
          tags: string[]
          title: string
          views?: number
        }
        Update: {
          accepted?: number | null
          answers?: number
          author?: string | null
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: never
          last_at?: string
          score?: number
          search?: never
          tags?: string[]
          title?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "qa_questions_accepted_fkey"
            columns: ["accepted"]
            isOneToOne: false
            referencedRelation: "qa_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_votes: {
        Row: {
          at: string
          kind: string
          target: number
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          at?: string
          kind: string
          target: number
          user_id: string
          value: number
        }
        Update: {
          at?: string
          kind?: string
          target?: number
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: number
          message_id: number | null
          note: string
          qa_id: number | null
          qa_kind: string | null
          reason: string
          reported: string
          reporter: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          message_id?: number | null
          note?: string
          qa_id?: number | null
          qa_kind?: string | null
          reason: string
          reported: string
          reporter: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Update: {
          created_at?: string
          id?: never
          message_id?: number | null
          note?: string
          qa_id?: number | null
          qa_kind?: string | null
          reason?: string
          reported?: string
          reporter?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      resume_docs: {
        Row: {
          analysis: NonNullable<Json>
          created_at: string
          id: string
          marks: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis: NonNullable<Json>
          created_at?: string
          id?: string
          marks?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          analysis?: NonNullable<Json>
          created_at?: string
          id?: string
          marks?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_groups: {
        Row: {
          about: string
          code: string
          created_at: string
          goal: number
          id: string
          name: string
          owner: string
        }
        ComputedFields: never
        Insert: {
          about?: string
          code: string
          created_at?: string
          goal?: number
          id?: string
          name: string
          owner: string
        }
        Update: {
          about?: string
          code?: string
          created_at?: string
          goal?: number
          id?: string
          name?: string
          owner?: string
        }
        Relationships: []
      }
      user_state: {
        Row: {
          client_at: number
          key: string
          size: number | null
          updated_at: string
          user_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          client_at: number
          key: string
          size?: never
          updated_at?: string
          user_id: string
          value: NonNullable<Json>
        }
        Update: {
          client_at?: number
          key?: string
          size?: never
          updated_at?: string
          user_id?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_qa_delete: { Args: { kind: string; target: number }; Returns: Json }
      admin_resolve: {
        Args: { report_id: number; resolution: string }
        Returns: Json
      }
      admin_suspend: {
        Args: { days: number; reason: string; target: string }
        Returns: Json
      }
      am_i_admin: { Args: Record<PropertyKey, never>; Returns: Json }
      backup_codes_left: { Args: Record<PropertyKey, never>; Returns: number }
      board_create: { Args: { chat_id: string; title: string }; Returns: Json }
      board_get: { Args: { board_id: string }; Returns: Json }
      board_rename: { Args: { board_id: string; title: string }; Returns: Json }
      board_save: { Args: { board_id: string; els: Json }; Returns: Json }
      buddy_answer: { Args: { accept: boolean; name: string }; Returns: Json }
      buddy_ask: { Args: { name: string }; Returns: Json }
      buddy_end: { Args: Record<PropertyKey, never>; Returns: Json }
      buddy_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      cert_get: { Args: { code: string }; Returns: Json }
      cert_issue: { Args: { name: string; track: string }; Returns: Json }
      cert_status: { Args: Record<PropertyKey, never>; Returns: Json }
      chat_delete: { Args: { message_id: number }; Returns: Json }
      chat_images_stale: { Args: Record<PropertyKey, never>; Returns: Json }
      chat_list: { Args: Record<PropertyKey, never>; Returns: Json }
      chat_messages: {
        Args: { before: number; chat_id: string }
        Returns: Json
      }
      chat_mute: { Args: { chat_id: string; muted: boolean }; Returns: Json }
      chat_open: { Args: { name: string }; Returns: Json }
      chat_open_group: { Args: { group_id: string }; Returns: Json }
      chat_read: { Args: { chat_id: string; upto: number }; Returns: Json }
      chat_report: {
        Args: { message_id: number; note: string; reason: string }
        Returns: Json
      }
      chat_send: {
        Args: { body: string; chat_id: string; reply_to?: number }
        Returns: Json
      }
      chat_send_image: {
        Args: {
          caption?: string
          chat_id: string
          name: string
          reply_to?: number
        }
        Returns: Json
      }
      chat_unread: { Args: Record<PropertyKey, never>; Returns: number }
      claim_resume_run: { Args: Record<PropertyKey, never>; Returns: Json }
      class_cancel: { Args: { class_id: string }; Returns: Json }
      class_create: {
        Args: {
          about: string
          at: string
          chapter: string
          group_id: string
          link: string
          minutes: number
          title: string
        }
        Returns: Json
      }
      class_recording: {
        Args: { class_id: string; recording: string }
        Returns: Json
      }
      class_rsvp: { Args: { answer: string; class_id: string }; Returns: Json }
      class_update: {
        Args: {
          about: string
          at: string
          chapter: string
          class_id: string
          link: string
          minutes: number
          title: string
        }
        Returns: Json
      }
      create_backup_codes: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      delete_my_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      email_status: { Args: { address: string }; Returns: Json }
      email_unsubscribe: {
        Args: { kind?: string; token: string }
        Returns: Json
      }
      end_my_session: { Args: { target: string }; Returns: boolean }
      feed_post: { Args: { data: Json; kind: string }; Returns: Json }
      group_answer: {
        Args: { accept: boolean; group_id: string; name: string }
        Returns: Json
      }
      group_classes: { Args: { group_id: string }; Returns: Json }
      group_create: { Args: { about: string; name: string }; Returns: Json }
      group_delete: { Args: { group_id: string }; Returns: Json }
      group_edit: {
        Args: { about: string; group_id: string; name: string }
        Returns: Json
      }
      group_join: { Args: { code: string }; Returns: Json }
      group_leave: { Args: { group_id: string }; Returns: Json }
      group_mine: { Args: Record<PropertyKey, never>; Returns: Json }
      group_new_code: { Args: { group_id: string }; Returns: Json }
      group_plan: { Args: { group_id: string }; Returns: Json }
      group_preview: { Args: { code: string }; Returns: Json }
      group_remove: { Args: { group_id: string; name: string }; Returns: Json }
      group_set_goal: {
        Args: { goal: number; group_id: string }
        Returns: Json
      }
      invite_preview: { Args: { code: string }; Returns: Json }
      my_notifications: { Args: Record<PropertyKey, never>; Returns: Json }
      my_security_activity: { Args: Record<PropertyKey, never>; Returns: Json }
      network_block: { Args: { name: string }; Returns: Json }
      network_cheer: { Args: { kind: string; name: string }; Returns: Json }
      network_feed: { Args: Record<PropertyKey, never>; Returns: Json }
      network_find: { Args: { query: string }; Returns: Json }
      network_invite_code: { Args: { fresh: boolean }; Returns: Json }
      network_mentors: { Args: Record<PropertyKey, never>; Returns: Json }
      network_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      network_profile: { Args: { name: string }; Returns: Json }
      network_redeem: { Args: { code: string }; Returns: Json }
      network_remove: { Args: { name: string }; Returns: Json }
      network_report: {
        Args: { name: string; note: string; reason: string }
        Returns: Json
      }
      network_request: { Args: { name: string }; Returns: Json }
      network_respond: {
        Args: { accept: boolean; name: string }
        Returns: Json
      }
      network_seen: { Args: Record<PropertyKey, never>; Returns: undefined }
      network_suggest: { Args: Record<PropertyKey, never>; Returns: Json }
      network_unblock: { Args: { name: string }; Returns: Json }
      peer_answer: { Args: { accept: boolean; id: string }; Returns: Json }
      peer_cancel: { Args: { id: string }; Returns: Json }
      peer_get: { Args: { id: string }; Returns: Json }
      peer_invite: {
        Args: {
          at: string
          interview_them: boolean
          link: string
          minutes: number
          name: string
          note: string
          topic: string
        }
        Returns: Json
      }
      peer_list: { Args: Record<PropertyKey, never>; Returns: Json }
      peer_score: { Args: { id: string; score: Json }; Returns: Json }
      plan_progress: {
        Args: { done: string[]; group_id: string; week: string }
        Returns: Json
      }
      plan_set: {
        Args: {
          chapters: string[]
          group_id: string
          note: string
          week: string
        }
        Returns: Json
      }
      public_profile: { Args: { name: string }; Returns: Json }
      push_config: { Args: Record<PropertyKey, never>; Returns: Json }
      push_dead: {
        Args: { endpoints: string[]; gone: boolean }
        Returns: undefined
      }
      push_drop: { Args: { endpoint: string }; Returns: Json }
      push_get: { Args: { endpoint: string }; Returns: Json }
      push_jobs: { Args: Record<PropertyKey, never>; Returns: Json }
      push_public_key: { Args: Record<PropertyKey, never>; Returns: string }
      push_save: {
        Args: {
          auth: string
          endpoint: string
          goal: boolean
          mocks: boolean
          news: boolean
          p256dh: string
          tz: string
        }
        Returns: Json
      }
      qa_accept: { Args: { answer_id: number }; Returns: Json }
      qa_answer: { Args: { body: string; question_id: number }; Returns: Json }
      qa_ask: {
        Args: { body: string; tags: string[]; title: string }
        Returns: Json
      }
      qa_delete: { Args: { kind: string; target: number }; Returns: Json }
      qa_edit: {
        Args: {
          body: string
          kind: string
          tags: string[]
          target: number
          title: string
        }
        Returns: Json
      }
      qa_get: { Args: { question_id: number }; Returns: Json }
      qa_list: {
        Args: { page: number; query: string; sort: string; tag: string }
        Returns: Json
      }
      qa_report: {
        Args: { kind: string; note: string; reason: string; target: number }
        Returns: Json
      }
      qa_sidebar: { Args: Record<PropertyKey, never>; Returns: Json }
      qa_user: { Args: { name: string }; Returns: Json }
      qa_view: { Args: { question_id: number }; Returns: undefined }
      qa_vote: {
        Args: { kind: string; target: number; value: number }
        Returns: Json
      }
      race_answer: { Args: { accept: boolean; race_id: string }; Returns: Json }
      race_board: { Args: { group_id: string }; Returns: Json }
      race_invite: { Args: { code: string; group_id: string }; Returns: Json }
      read_notifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      site_check_record: {
        Args: { detail: string; ok: boolean }
        Returns: Json
      }
      use_backup_code: { Args: { code: string }; Returns: Json }
      weekly_batch: { Args: { lim?: number }; Returns: Json }
      weekly_mark_sent: { Args: { ids: string[]; wk: string }; Returns: number }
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

