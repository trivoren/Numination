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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      _migrations: {
        Row: {
          applied_at: string
          checksum: string
          duration_ms: number
          error: string | null
          id: string
          name: string
          success: boolean
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          checksum: string
          duration_ms: number
          error?: string | null
          id: string
          name: string
          success?: boolean
        }
        Update: {
          applied_at?: string
          checksum?: string
          duration_ms?: number
          error?: string | null
          id?: string
          name?: string
          success?: boolean
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          created_at: string
          detail: string | null
          id: string
          ip: string | null
          level: string
          meta: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          detail?: string | null
          id?: string
          ip?: string | null
          level?: string
          meta?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          detail?: string | null
          id?: string
          ip?: string | null
          level?: string
          meta?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      AiMode: {
        Row: {
          createdAt: string
          description: string
          enabled: boolean
          iconName: string
          id: string
          label: string
          model: string
          requiresPro: boolean
          sortOrder: number
          systemPrompt: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          description?: string
          enabled?: boolean
          iconName?: string
          id: string
          label: string
          model?: string
          requiresPro?: boolean
          sortOrder?: number
          systemPrompt?: string
        }
        Update: {
          createdAt?: string
          description?: string
          enabled?: boolean
          iconName?: string
          id?: string
          label?: string
          model?: string
          requiresPro?: boolean
          sortOrder?: number
          systemPrompt?: string
        }
        Relationships: []
      }
      ape_errors: {
        Row: {
          created_at: string
          evidence: NonNullable<Json>
          id: string
          job_id: string | null
          message: string
          severity: string
          source: string
          target_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          job_id?: string | null
          message: string
          severity?: string
          source?: string
          target_url?: string | null
          title: string
        }
        Update: {
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          job_id?: string | null
          message?: string
          severity?: string
          source?: string
          target_url?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ape_errors_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ape_scan_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      ape_scan_jobs: {
        Row: {
          created_at: string
          error: string | null
          findings_count: number
          finished_at: string | null
          id: string
          max_pages: number
          requested_by: string | null
          started_at: string | null
          status: string
          summary: NonNullable<Json>
          target_url: string | null
          type: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          findings_count?: number
          finished_at?: string | null
          id?: string
          max_pages?: number
          requested_by?: string | null
          started_at?: string | null
          status?: string
          summary?: NonNullable<Json>
          target_url?: string | null
          type: string
          worker_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          findings_count?: number
          finished_at?: string | null
          id?: string
          max_pages?: number
          requested_by?: string | null
          started_at?: string | null
          status?: string
          summary?: NonNullable<Json>
          target_url?: string | null
          type?: string
          worker_id?: string | null
        }
        Relationships: []
      }
      AppVersion: {
        Row: {
          build: number | null
          channel: string
          createdAt: string
          downloadUrl: string
          id: string
          mandatory: boolean
          notes: string | null
          platform: string
          publishedAt: string | null
          releaseNotes: string | null
          sha256: string | null
          signatureUrl: string | null
          sizeBytes: number | null
          updatedAt: string
          version: string
        }
        ComputedFields: never
        Insert: {
          build?: number | null
          channel?: string
          createdAt?: string
          downloadUrl: string
          id: string
          mandatory?: boolean
          notes?: string | null
          platform: string
          publishedAt?: string | null
          releaseNotes?: string | null
          sha256?: string | null
          signatureUrl?: string | null
          sizeBytes?: number | null
          updatedAt?: string
          version: string
        }
        Update: {
          build?: number | null
          channel?: string
          createdAt?: string
          downloadUrl?: string
          id?: string
          mandatory?: boolean
          notes?: string | null
          platform?: string
          publishedAt?: string | null
          releaseNotes?: string | null
          sha256?: string | null
          signatureUrl?: string | null
          sizeBytes?: number | null
          updatedAt?: string
          version?: string
        }
        Relationships: []
      }
      Artifact: {
        Row: {
          chatId: string | null
          content: string
          createdAt: string
          id: string
          kind: string
          language: string
          mimeType: string | null
          sizeBytes: number | null
          storagePath: string | null
          title: string
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          chatId?: string | null
          content?: string
          createdAt?: string
          id?: string
          kind?: string
          language?: string
          mimeType?: string | null
          sizeBytes?: number | null
          storagePath?: string | null
          title?: string
          updatedAt?: string
          userId: string
        }
        Update: {
          chatId?: string | null
          content?: string
          createdAt?: string
          id?: string
          kind?: string
          language?: string
          mimeType?: string | null
          sizeBytes?: number | null
          storagePath?: string | null
          title?: string
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Artifact_chatId_fkey"
            columns: ["chatId"]
            isOneToOne: false
            referencedRelation: "Chat"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          ip: string | null
          meta: Json | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          meta?: Json | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          meta?: Json | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      AuditLog: {
        Row: {
          action: string
          actorId: string
          details: string | null
          id: string
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actorId: string
          details?: string | null
          id?: string
          timestamp?: string
        }
        Update: {
          action?: string
          actorId?: string
          details?: string | null
          id?: string
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "AuditLog_actorId_fkey"
            columns: ["actorId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "AuditLog_actorId_fkey"
            columns: ["actorId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      BillingPlan: {
        Row: {
          bestvalue: boolean | null
          credits: number
          id: string
          pricelabel: string
          priceusd: string
          tier: string | null
          tierdurationdays: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          bestvalue?: boolean | null
          credits: number
          id: string
          pricelabel: string
          priceusd: string
          tier?: string | null
          tierdurationdays?: number | null
          title: string
        }
        Update: {
          bestvalue?: boolean | null
          credits?: number
          id?: string
          pricelabel?: string
          priceusd?: string
          tier?: string | null
          tierdurationdays?: number | null
          title?: string
        }
        Relationships: []
      }
      Chat: {
        Row: {
          createdAt: string
          id: string
          isGhost: boolean
          mode: string
          projectId: string | null
          title: string
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          id?: string
          isGhost?: boolean
          mode?: string
          projectId?: string | null
          title?: string
          updatedAt?: string
          userId: string
        }
        Update: {
          createdAt?: string
          id?: string
          isGhost?: boolean
          mode?: string
          projectId?: string | null
          title?: string
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Chat_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: false
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Chat_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Chat_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      coder_files: {
        Row: {
          content: string
          created_at: string
          filename: string
          id: string
          language: string | null
          size_bytes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          filename: string
          id?: string
          language?: string | null
          size_bytes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          filename?: string
          id?: string
          language?: string | null
          size_bytes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coder_usage_daily: {
        Row: {
          chat_uses: number
          coder_uses: number
          day: string
          image_uses: number
          notified: boolean
          total_uses: number
          updated_at: string
          user_id: string
          voice_uses: number
        }
        ComputedFields: never
        Insert: {
          chat_uses?: number
          coder_uses?: number
          day: string
          image_uses?: number
          notified?: boolean
          total_uses?: number
          updated_at?: string
          user_id: string
          voice_uses?: number
        }
        Update: {
          chat_uses?: number
          coder_uses?: number
          day?: string
          image_uses?: number
          notified?: boolean
          total_uses?: number
          updated_at?: string
          user_id?: string
          voice_uses?: number
        }
        Relationships: []
      }
      connector_integrations: {
        Row: {
          access_token_encrypted: string
          account_email: string | null
          connected_at: string
          expires_at: string | null
          id: string
          metadata: NonNullable<Json>
          provider: string
          refresh_token_encrypted: string | null
          scopes: string[]
          token_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_encrypted: string
          account_email?: string | null
          connected_at?: string
          expires_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          provider: string
          refresh_token_encrypted?: string | null
          scopes?: string[]
          token_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_encrypted?: string
          account_email?: string | null
          connected_at?: string
          expires_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          provider?: string
          refresh_token_encrypted?: string | null
          scopes?: string[]
          token_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connector_integrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connector_integrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      connector_oauth_states: {
        Row: {
          code_verifier: string | null
          consumed_at: string | null
          created_at: string
          expires_at: string
          provider: string
          state_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_verifier?: string | null
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          provider: string
          state_hash: string
          user_id: string
        }
        Update: {
          code_verifier?: string | null
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          provider?: string
          state_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "connector_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connector_oauth_states_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      CreditLog: {
        Row: {
          amount: number
          id: string
          reason: string
          timestamp: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: string
          reason: string
          timestamp?: string
          userId: string
        }
        Update: {
          amount?: number
          id?: string
          reason?: string
          timestamp?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "CreditLog_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "CreditLog_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      credits: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      Credits: {
        Row: {
          balance: number
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updatedAt?: string
          userId: string
        }
        Update: {
          balance?: number
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Credits_userId_fkey"
            columns: ["userId"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Credits_userId_fkey"
            columns: ["userId"]
            isOneToOne: true
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_assessments: {
        Row: {
          classroom_id: string
          created_at: string
          description: string
          due_at: string | null
          id: string
          max_score: number
          period_id: string | null
          status: string
          subject_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          description?: string
          due_at?: string | null
          id?: string
          max_score?: number
          period_id?: string | null
          status?: string
          subject_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          classroom_id?: string
          created_at?: string
          description?: string
          due_at?: string | null
          id?: string
          max_score?: number
          period_id?: string | null
          status?: string
          subject_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_assessments_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_assessments_period_id_classroom_id_fkey"
            columns: ["period_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "education_periods"
            referencedColumns: ["id", "classroom_id"]
          },
          {
            foreignKeyName: "education_assessments_subject_id_classroom_id_fkey"
            columns: ["subject_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "education_subjects"
            referencedColumns: ["id", "classroom_id"]
          },
        ]
      }
      education_classroom_members: {
        Row: {
          classroom_id: string
          created_at: string
          id: string
          joined_at: string
          removed_at: string | null
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          id?: string
          joined_at?: string
          removed_at?: string | null
          status?: string
          student_id: string
        }
        Update: {
          classroom_id?: string
          created_at?: string
          id?: string
          joined_at?: string
          removed_at?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_classroom_members_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_classroom_members_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_classroom_members_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_classrooms: {
        Row: {
          created_at: string
          description: string
          id: string
          is_archived: boolean
          join_code: string
          name: string
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_archived?: boolean
          join_code?: string
          name: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_archived?: boolean
          join_code?: string
          name?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_classrooms_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_classrooms_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_grade_history: {
        Row: {
          action: string
          actor_id: string | null
          assessment_id: string
          classroom_id: string
          created_at: string
          grade_id: string
          id: string
          new_feedback: string
          new_score: number
          previous_feedback: string | null
          previous_score: number | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          assessment_id: string
          classroom_id: string
          created_at?: string
          grade_id: string
          id?: string
          new_feedback?: string
          new_score: number
          previous_feedback?: string | null
          previous_score?: number | null
          student_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          assessment_id?: string
          classroom_id?: string
          created_at?: string
          grade_id?: string
          id?: string
          new_feedback?: string
          new_score?: number
          previous_feedback?: string | null
          previous_score?: number | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_grade_history_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "education_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_grade_id_fkey"
            columns: ["grade_id"]
            isOneToOne: false
            referencedRelation: "education_grades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grade_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_grades: {
        Row: {
          assessment_id: string
          feedback: string
          graded_at: string
          graded_by: string
          id: string
          score: number
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          feedback?: string
          graded_at?: string
          graded_by: string
          id?: string
          score: number
          student_id: string
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          feedback?: string
          graded_at?: string
          graded_by?: string
          id?: string
          score?: number
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_grades_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "education_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grades_graded_by_fkey"
            columns: ["graded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grades_graded_by_fkey"
            columns: ["graded_by"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_lesson_plans: {
        Row: {
          classroom_id: string
          created_at: string
          duration_minutes: number
          generated_by: string | null
          generation_prompt: string
          grade_level: string
          id: string
          objectives: string[]
          plan_content: NonNullable<Json>
          status: string
          subject_id: string | null
          teacher_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          duration_minutes?: number
          generated_by?: string | null
          generation_prompt?: string
          grade_level?: string
          id?: string
          objectives?: string[]
          plan_content?: NonNullable<Json>
          status?: string
          subject_id?: string | null
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          classroom_id?: string
          created_at?: string
          duration_minutes?: number
          generated_by?: string | null
          generation_prompt?: string
          grade_level?: string
          id?: string
          objectives?: string[]
          plan_content?: NonNullable<Json>
          status?: string
          subject_id?: string | null
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_lesson_plans_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_lesson_plans_subject_id_classroom_id_fkey"
            columns: ["subject_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "education_subjects"
            referencedColumns: ["id", "classroom_id"]
          },
          {
            foreignKeyName: "education_lesson_plans_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "education_lesson_plans_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      education_periods: {
        Row: {
          classroom_id: string
          created_at: string
          ends_on: string | null
          id: string
          name: string
          starts_on: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          ends_on?: string | null
          id?: string
          name: string
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          classroom_id?: string
          created_at?: string
          ends_on?: string | null
          id?: string
          name?: string
          starts_on?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_periods_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
        ]
      }
      education_subjects: {
        Row: {
          classroom_id: string
          color: string
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          color?: string
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          classroom_id?: string
          color?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_subjects_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "education_classrooms"
            referencedColumns: ["id"]
          },
        ]
      }
      email_verification_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id: string
          token_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          enabled: boolean
          key: string
          plans: string[] | null
          rollout: number
          updated_at: string
          updated_by: string | null
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          plans?: string[] | null
          rollout?: number
          updated_at?: string
          updated_by?: string | null
          value?: Json | null
        }
        Update: {
          enabled?: boolean
          key?: string
          plans?: string[] | null
          rollout?: number
          updated_at?: string
          updated_by?: string | null
          value?: Json | null
        }
        Relationships: []
      }
      git_connections: {
        Row: {
          branch: string
          created_at: string
          id: string
          last_push_at: string | null
          owner: string
          repo: string
          token_cipher: string | null
          token_iv: string | null
          token_tag: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          branch?: string
          created_at?: string
          id?: string
          last_push_at?: string | null
          owner: string
          repo: string
          token_cipher?: string | null
          token_iv?: string | null
          token_tag?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          branch?: string
          created_at?: string
          id?: string
          last_push_at?: string | null
          owner?: string
          repo?: string
          token_cipher?: string | null
          token_iv?: string | null
          token_tag?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      location_weather_cache: {
        Row: {
          cache_key: string
          expires_at: string
          fetched_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          expires_at: string
          fetched_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          expires_at?: string
          fetched_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      Memory: {
        Row: {
          category: string | null
          content: string
          createdAt: string
          embedding: string | null
          extension: string | null
          id: string
          lastUsedAt: string | null
          metadata: Json | null
          path: string | null
          pinned: boolean
          projectId: string | null
          relevance: number | null
          source: string | null
          tags: string[] | null
          title: string
          type: string
          updatedAt: string
          useCount: number | null
          userId: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: string
          createdAt?: string
          embedding?: string | null
          extension?: string | null
          id?: string
          lastUsedAt?: string | null
          metadata?: Json | null
          path?: string | null
          pinned?: boolean
          projectId?: string | null
          relevance?: number | null
          source?: string | null
          tags?: string[] | null
          title: string
          type?: string
          updatedAt?: string
          useCount?: number | null
          userId: string
        }
        Update: {
          category?: string | null
          content?: string
          createdAt?: string
          embedding?: string | null
          extension?: string | null
          id?: string
          lastUsedAt?: string | null
          metadata?: Json | null
          path?: string | null
          pinned?: boolean
          projectId?: string | null
          relevance?: number | null
          source?: string | null
          tags?: string[] | null
          title?: string
          type?: string
          updatedAt?: string
          useCount?: number | null
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Memory_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: false
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Memory_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Memory_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      Message: {
        Row: {
          chatId: string
          content: string
          createdAt: string
          id: string
          role: string
          sources: Json | null
        }
        ComputedFields: never
        Insert: {
          chatId: string
          content: string
          createdAt?: string
          id?: string
          role: string
          sources?: Json | null
        }
        Update: {
          chatId?: string
          content?: string
          createdAt?: string
          id?: string
          role?: string
          sources?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "Message_chatId_fkey"
            columns: ["chatId"]
            isOneToOne: false
            referencedRelation: "Chat"
            referencedColumns: ["id"]
          },
        ]
      }
      MessageFeedback: {
        Row: {
          chatId: string | null
          createdAt: string
          id: string
          kind: string
          messageId: string
          note: string | null
          userId: string
        }
        ComputedFields: never
        Insert: {
          chatId?: string | null
          createdAt?: string
          id?: string
          kind: string
          messageId: string
          note?: string | null
          userId: string
        }
        Update: {
          chatId?: string | null
          createdAt?: string
          id?: string
          kind?: string
          messageId?: string
          note?: string | null
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "MessageFeedback_chatId_fkey"
            columns: ["chatId"]
            isOneToOne: false
            referencedRelation: "Chat"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "MessageFeedback_messageId_fkey"
            columns: ["messageId"]
            isOneToOne: false
            referencedRelation: "Message"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "MessageFeedback_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "MessageFeedback_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      Notification: {
        Row: {
          createdAt: string
          id: string
          message: string
          metadata: Json | null
          read: boolean
          title: string
          type: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          id?: string
          message: string
          metadata?: Json | null
          read?: boolean
          title: string
          type: string
          userId: string
        }
        Update: {
          createdAt?: string
          id?: string
          message?: string
          metadata?: Json | null
          read?: boolean
          title?: string
          type?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Notification_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Notification_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          dedupe_key: string | null
          id: string
          link: string | null
          meta: Json | null
          priority: string
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          link?: string | null
          meta?: Json | null
          priority?: string
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          link?: string | null
          meta?: Json | null
          priority?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      numination_ai_jobs: {
        Row: {
          attempts: number
          chat_id: string | null
          completed_at: string | null
          created_at: string
          error_code: string | null
          error_message: string | null
          id: string
          idempotency_key: string
          job_type: string
          payload: NonNullable<Json>
          project_id: string | null
          queue_msg_id: number | null
          request_hash: string
          result: Json | null
          started_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          chat_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id: string
          idempotency_key: string
          job_type: string
          payload: NonNullable<Json>
          project_id?: string | null
          queue_msg_id?: number | null
          request_hash: string
          result?: Json | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          chat_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id?: string
          idempotency_key?: string
          job_type?: string
          payload?: NonNullable<Json>
          project_id?: string | null
          queue_msg_id?: number | null
          request_hash?: string
          result?: Json | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "numination_ai_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "numination_ai_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_audit_logs: {
        Row: {
          created_at: string
          id: string
          ip: string | null
          meta: NonNullable<Json>
          order_id: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          ip?: string | null
          meta?: NonNullable<Json>
          order_id?: string | null
          status: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip?: string | null
          meta?: NonNullable<Json>
          order_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payment_idempotency: {
        Row: {
          created_at: string
          expires_at: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          key: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          key?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          credits_granted: number
          currency: string
          id: string
          package_id: string | null
          paypal_order_id: string | null
          provider: string
          provider_order_id: string | null
          provider_transaction_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          credits_granted?: number
          currency?: string
          id?: string
          package_id?: string | null
          paypal_order_id?: string | null
          provider?: string
          provider_order_id?: string | null
          provider_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          credits_granted?: number
          currency?: string
          id?: string
          package_id?: string | null
          paypal_order_id?: string | null
          provider?: string
          provider_order_id?: string | null
          provider_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "BillingPlan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      PendingRecharge: {
        Row: {
          createdAt: string
          creditAmount: number
          id: string
          packageId: string
          planTier: string | null
          priceLabel: string
          referenceCode: string
          resolvedAt: string | null
          resolvedBy: string | null
          status: string
          tierDurationDays: number | null
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          creditAmount: number
          id?: string
          packageId: string
          planTier?: string | null
          priceLabel: string
          referenceCode: string
          resolvedAt?: string | null
          resolvedBy?: string | null
          status?: string
          tierDurationDays?: number | null
          userId: string
        }
        Update: {
          createdAt?: string
          creditAmount?: number
          id?: string
          packageId?: string
          planTier?: string | null
          priceLabel?: string
          referenceCode?: string
          resolvedAt?: string | null
          resolvedBy?: string | null
          status?: string
          tierDurationDays?: number | null
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "PendingRecharge_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "PendingRecharge_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      personas: {
        Row: {
          avatar: string
          color: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          system_prompt: string
          temperature: number
          updated_at: string
          usage_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          system_prompt?: string
          temperature?: number
          updated_at?: string
          usage_count?: number
          user_id: string
        }
        Update: {
          avatar?: string
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          system_prompt?: string
          temperature?: number
          updated_at?: string
          usage_count?: number
          user_id?: string
        }
        Relationships: []
      }
      processed_webhook_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age_verified: boolean
          ageBannedAt: string | null
          ageVerifiedAt: string | null
          auth_provider: string | null
          auth_version: number | null
          avatarUrl: string | null
          banned: boolean
          created_at: string
          createdAt: string
          credits: number | null
          dateOfBirth: string | null
          displayName: string | null
          email: string
          email_verified: boolean | null
          email_verify_expires: string | null
          email_verify_token: string | null
          failed_attempts: number | null
          id: string
          last_ad_reward_at: string | null
          last_login_at: string | null
          last_login_ip: string | null
          last_quota_reset: string | null
          locked_until: string | null
          name: string | null
          password_hash: string | null
          picture: string | null
          plan: string
          pro_expires_at: string | null
          proExpiresAt: string | null
          pronouns: string | null
          reset_token: string | null
          reset_token_expires: string | null
          role: string
          suspended_until: string | null
          tier: string
          updated_at: string | null
          updatedAt: string | null
          verify_attempts: number | null
        }
        ComputedFields: never
        Insert: {
          age_verified?: boolean
          ageBannedAt?: string | null
          ageVerifiedAt?: string | null
          auth_provider?: string | null
          auth_version?: number | null
          avatarUrl?: string | null
          banned?: boolean
          created_at?: string
          createdAt?: string
          credits?: number | null
          dateOfBirth?: string | null
          displayName?: string | null
          email: string
          email_verified?: boolean | null
          email_verify_expires?: string | null
          email_verify_token?: string | null
          failed_attempts?: number | null
          id: string
          last_ad_reward_at?: string | null
          last_login_at?: string | null
          last_login_ip?: string | null
          last_quota_reset?: string | null
          locked_until?: string | null
          name?: string | null
          password_hash?: string | null
          picture?: string | null
          plan?: string
          pro_expires_at?: string | null
          proExpiresAt?: string | null
          pronouns?: string | null
          reset_token?: string | null
          reset_token_expires?: string | null
          role?: string
          suspended_until?: string | null
          tier?: string
          updated_at?: string | null
          updatedAt?: string | null
          verify_attempts?: number | null
        }
        Update: {
          age_verified?: boolean
          ageBannedAt?: string | null
          ageVerifiedAt?: string | null
          auth_provider?: string | null
          auth_version?: number | null
          avatarUrl?: string | null
          banned?: boolean
          created_at?: string
          createdAt?: string
          credits?: number | null
          dateOfBirth?: string | null
          displayName?: string | null
          email?: string
          email_verified?: boolean | null
          email_verify_expires?: string | null
          email_verify_token?: string | null
          failed_attempts?: number | null
          id?: string
          last_ad_reward_at?: string | null
          last_login_at?: string | null
          last_login_ip?: string | null
          last_quota_reset?: string | null
          locked_until?: string | null
          name?: string | null
          password_hash?: string | null
          picture?: string | null
          plan?: string
          pro_expires_at?: string | null
          proExpiresAt?: string | null
          pronouns?: string | null
          reset_token?: string | null
          reset_token_expires?: string | null
          role?: string
          suspended_until?: string | null
          tier?: string
          updated_at?: string | null
          updatedAt?: string | null
          verify_attempts?: number | null
        }
        Relationships: []
      }
      Project: {
        Row: {
          createdAt: string
          description: string | null
          id: string
          language: string | null
          lastOpenedAt: string | null
          name: string
          settings: Json | null
          status: string | null
          tags: Json | null
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          description?: string | null
          id?: string
          language?: string | null
          lastOpenedAt?: string | null
          name: string
          settings?: Json | null
          status?: string | null
          tags?: Json | null
          updatedAt?: string
          userId: string
        }
        Update: {
          createdAt?: string
          description?: string | null
          id?: string
          language?: string | null
          lastOpenedAt?: string | null
          name?: string
          settings?: Json | null
          status?: string | null
          tags?: Json | null
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Project_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Project_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      ProjectFile: {
        Row: {
          content: string | null
          createdAt: string
          id: string
          isDirectory: boolean
          name: string
          parentId: string | null
          path: string
          projectId: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          createdAt?: string
          id?: string
          isDirectory?: boolean
          name: string
          parentId?: string | null
          path: string
          projectId: string
          updatedAt?: string
        }
        Update: {
          content?: string | null
          createdAt?: string
          id?: string
          isDirectory?: boolean
          name?: string
          parentId?: string | null
          path?: string
          projectId?: string
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "ProjectFile_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: false
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
        ]
      }
      ProjectFileRevision: {
        Row: {
          action: string
          content: string | null
          createdAt: string
          fileId: string | null
          id: string
          path: string
          projectId: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          action: string
          content?: string | null
          createdAt?: string
          fileId?: string | null
          id?: string
          path: string
          projectId: string
          userId: string
        }
        Update: {
          action?: string
          content?: string | null
          createdAt?: string
          fileId?: string | null
          id?: string
          path?: string
          projectId?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "ProjectFileRevision_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: false
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ProjectFileRevision_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ProjectFileRevision_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      ProjectPreviewSession: {
        Row: {
          createdAt: string
          expiresAt: string
          previewUrl: string
          projectId: string
          runtimeSessionId: string
          status: string
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          expiresAt: string
          previewUrl: string
          projectId: string
          runtimeSessionId: string
          status?: string
          updatedAt?: string
          userId: string
        }
        Update: {
          createdAt?: string
          expiresAt?: string
          previewUrl?: string
          projectId?: string
          runtimeSessionId?: string
          status?: string
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "ProjectPreviewSession_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: true
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
        ]
      }
      prompt_folders: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      rag_chunks: {
        Row: {
          chunk_index: number
          content: string
          created_at: string
          doc_id: string
          embedding: string | null
          id: string
          tokens: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          content: string
          created_at?: string
          doc_id: string
          embedding?: string | null
          id?: string
          tokens?: number | null
          user_id: string
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string
          doc_id?: string
          embedding?: string | null
          id?: string
          tokens?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rag_chunks_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: false
            referencedRelation: "rag_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      rag_documents: {
        Row: {
          bytes: number
          chars: number
          chunk_count: number
          created_at: string
          embedding_model: string | null
          error: string | null
          extractor: string | null
          filename: string
          id: string
          meta: Json | null
          pages: number | null
          status: string
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bytes?: number
          chars?: number
          chunk_count?: number
          created_at?: string
          embedding_model?: string | null
          error?: string | null
          extractor?: string | null
          filename: string
          id?: string
          meta?: Json | null
          pages?: number | null
          status?: string
          title?: string | null
          user_id: string
        }
        Update: {
          bytes?: number
          chars?: number
          chunk_count?: number
          created_at?: string
          embedding_model?: string | null
          error?: string | null
          extractor?: string | null
          filename?: string
          id?: string
          meta?: Json | null
          pages?: number | null
          status?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_conversions: {
        Row: {
          code: string
          created_at: string
          id: string
          referred_credits: number
          referred_id: string
          referrer_credits: number
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          referred_credits?: number
          referred_id: string
          referrer_credits?: number
          referrer_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          referred_credits?: number
          referred_id?: string
          referrer_credits?: number
          referrer_id?: string
        }
        Relationships: []
      }
      referral_credit_ledger: {
        Row: {
          balance_after: number | null
          code: string | null
          created_at: string
          delta: number
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          code?: string | null
          created_at?: string
          delta: number
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          balance_after?: number | null
          code?: string | null
          created_at?: string
          delta?: number
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          clicks: number
          code: string
          conversions: number
          created_at: string
          credits_awarded: number
          display_name: string | null
          email: string | null
          id: string
          is_active: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          code: string
          conversions?: number
          created_at?: string
          credits_awarded?: number
          display_name?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          clicks?: number
          code?: string
          conversions?: number
          created_at?: string
          credits_awarded?: number
          display_name?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      revoked_sessions: {
        Row: {
          expires_at: string
          jti: string
          revoked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          jti: string
          revoked_at?: string
          user_id: string
        }
        Update: {
          expires_at?: string
          jti?: string
          revoked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_prompts: {
        Row: {
          content: string
          created_at: string
          description: string | null
          folder_id: string | null
          id: string
          is_favorite: boolean
          tags: string[]
          title: string
          updated_at: string
          usage_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          description?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          tags?: string[]
          title: string
          updated_at?: string
          usage_count?: number
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          description?: string | null
          folder_id?: string | null
          id?: string
          is_favorite?: boolean
          tags?: string[]
          title?: string
          updated_at?: string
          usage_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_prompts_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "prompt_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      StorageFile: {
        Row: {
          createdAt: string
          expiresAt: string
          id: string
          key: string
          mimeType: string | null
          size: number
          token: string
          url: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          expiresAt: string
          id?: string
          key: string
          mimeType?: string | null
          size: number
          token: string
          url: string
          userId: string
        }
        Update: {
          createdAt?: string
          expiresAt?: string
          id?: string
          key?: string
          mimeType?: string | null
          size?: number
          token?: string
          url?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "StorageFile_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "StorageFile_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          id: string
          paypal_subscription_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          paypal_subscription_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          paypal_subscription_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      user_moderation: {
        Row: {
          banned: boolean
          created_at: string
          incidents: number
          last_reason: string | null
          last_score: number
          strikes: number
          suspended_until: string | null
          total_score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned?: boolean
          created_at?: string
          incidents?: number
          last_reason?: string | null
          last_score?: number
          strikes?: number
          suspended_until?: string | null
          total_score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          banned?: boolean
          created_at?: string
          incidents?: number
          last_reason?: string | null
          last_score?: number
          strikes?: number
          suspended_until?: string | null
          total_score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          login_alerts_enabled: boolean
          newsletter_enabled: boolean
          product_updates_enabled: boolean
          theme: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          login_alerts_enabled?: boolean
          newsletter_enabled?: boolean
          product_updates_enabled?: boolean
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          login_alerts_enabled?: boolean
          newsletter_enabled?: boolean
          product_updates_enabled?: boolean
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      UserActivity: {
        Row: {
          createdAt: string
          description: string | null
          fileId: string | null
          id: string
          metadata: Json | null
          projectId: string | null
          title: string | null
          type: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          description?: string | null
          fileId?: string | null
          id?: string
          metadata?: Json | null
          projectId?: string | null
          title?: string | null
          type: string
          userId: string
        }
        Update: {
          createdAt?: string
          description?: string | null
          fileId?: string | null
          id?: string
          metadata?: Json | null
          projectId?: string | null
          title?: string | null
          type?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "UserActivity_projectId_fkey"
            columns: ["projectId"]
            isOneToOne: false
            referencedRelation: "Project"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "UserActivity_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "UserActivity_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "user_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          credits: number
          id: string
          last_ad_reward_at: string | null
          last_quota_reset: string | null
          plan: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          credits?: number
          id: string
          last_ad_reward_at?: string | null
          last_quota_reset?: string | null
          plan?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          credits?: number
          id?: string
          last_ad_reward_at?: string | null
          last_quota_reset?: string | null
          plan?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      web_vitals: {
        Row: {
          cls: number | null
          connection_type: string | null
          created_at: string
          device_type: string | null
          fcp: number | null
          fid: number | null
          id: string
          inp: number | null
          lcp: number | null
          meta: Json | null
          navigation_type: string | null
          path: string
          session_id: string | null
          ttfb: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cls?: number | null
          connection_type?: string | null
          created_at?: string
          device_type?: string | null
          fcp?: number | null
          fid?: number | null
          id?: string
          inp?: number | null
          lcp?: number | null
          meta?: Json | null
          navigation_type?: string | null
          path?: string
          session_id?: string | null
          ttfb?: number | null
          user_id?: string | null
        }
        Update: {
          cls?: number | null
          connection_type?: string | null
          created_at?: string
          device_type?: string | null
          fcp?: number | null
          fid?: number | null
          id?: string
          inp?: number | null
          lcp?: number | null
          meta?: Json | null
          navigation_type?: string | null
          path?: string
          session_id?: string | null
          ttfb?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      user_stats: {
        Row: {
          active_project_count: number | null
          chat_count: number | null
          created_at: string | null
          email: string | null
          id: string | null
          memory_count: number | null
          message_count: number | null
          plan: string | null
          project_count: number | null
        }
        ComputedFields: never
        Insert: {
          active_project_count?: never
          chat_count?: never
          created_at?: string | null
          email?: string | null
          id?: string | null
          memory_count?: never
          message_count?: never
          plan?: never
          project_count?: never
        }
        Update: {
          active_project_count?: never
          chat_count?: never
          created_at?: string | null
          email?: string | null
          id?: string | null
          memory_count?: never
          message_count?: never
          plan?: never
          project_count?: never
        }
        Relationships: []
      }
    }
    Functions: {
      acquire_api_request_lease: {
        Args: {
          p_lease_key: string
          p_lease_seconds?: number
          p_request_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      adjust_credits: {
        Args: {
          p_amount: number
          p_owner_id: string
          p_reason: string
          p_user_id: string
        }
        Returns: undefined
      }
      apply_credit_allowance:
        | { Args: { p_user_id: string }; Returns: number }
        | { Args: { p_timezone: string; p_user_id: string }; Returns: number }
      approve_recharge: {
        Args: { p_owner_id: string; p_request_id: string }
        Returns: {
          error: string
        }[]
      }
      assert_owner: { Args: { p_owner_id: string }; Returns: undefined }
      charge_ai_credit_to_cost: {
        Args: { p_reservation_id: string; p_total_cost: number }
        Returns: Json
      }
      check_email_exists: { Args: { p_email: string }; Returns: boolean }
      commit_ai_credit: { Args: { p_reservation_id: string }; Returns: boolean }
      consume_api_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: {
          allowed: boolean
          remaining: number
          retry_after_seconds: number
        }[]
      }
      consume_credit: {
        Args: { p_user_id: string }
        Returns: {
          remaining_balance: number
        }[]
      }
      consume_free_coder_request: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: boolean
      }
      education_has_pro: { Args: Record<PropertyKey, never>; Returns: boolean }
      education_join_classroom: {
        Args: { p_join_code: string }
        Returns: {
          classroom_id: string
          classroom_name: string
          joined_at: string
          membership_status: string
        }[]
      }
      fulfill_verified_payment: {
        Args: {
          p_event_id?: string
          p_provider: string
          p_provider_order_id: string
        }
        Returns: Json
      }
      get_credit_reset_info: { Args: { p_user_id: string }; Returns: Json }
      match_memories: {
        Args: {
          filter_user_id?: string
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          content: string
          id: string
          pinned: boolean
          projectId: string
          similarity: number
          title: string
          type: string
          userId: string
        }[]
      }
      numination_ack_job: { Args: { p_msg_id: number }; Returns: boolean }
      numination_claim_jobs: {
        Args: { p_qty?: number; p_visibility_seconds?: number }
        Returns: {
          enqueued_at: string
          message: Json
          msg_id: number
          read_ct: number
          vt: string
        }[]
      }
      numination_cleanup_queue_retention: {
        Args: { p_retention_days?: number }
        Returns: Json
      }
      numination_dead_letter_job: {
        Args: { p_failure_code: string; p_message: Json; p_msg_id: number }
        Returns: number
      }
      numination_enqueue_ai_job: {
        Args: {
          p_chat_id?: string
          p_idempotency_key: string
          p_job_id: string
          p_job_type: string
          p_payload: Json
          p_project_id?: string
          p_user_id: string
        }
        Returns: {
          duplicate: boolean
          job_id: string
          status: string
        }[]
      }
      numination_enqueue_job: {
        Args: { p_dedupe_key: string; p_job_type: string; p_payload: Json }
        Returns: number
      }
      numination_finish_ai_job: {
        Args: { p_job_id: string; p_reservation_id: string; p_result: Json }
        Returns: boolean
      }
      numination_queue_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          oldest_msg_age_sec: number
          queue_length: number
          queue_name: string
          scrape_time: string
          total_messages: number
        }[]
      }
      numination_retry_job: {
        Args: { p_delay_seconds?: number; p_msg_id: number }
        Returns: boolean
      }
      numination_worker_acquire_slot: {
        Args: { p_lease_seconds?: number; p_worker_id: string }
        Returns: boolean
      }
      numination_worker_release_slot: {
        Args: { p_worker_id: string }
        Returns: boolean
      }
      refund_ai_credit:
        | { Args: { p_reservation_id: string }; Returns: boolean }
        | {
            Args: { p_reason: string; p_user_id: string }
            Returns: {
              remaining_balance: number
            }[]
          }
      reject_recharge: {
        Args: { p_owner_id: string; p_request_id: string }
        Returns: {
          error: string
        }[]
      }
      release_api_request_lease: {
        Args: { p_lease_key: string; p_request_id: string }
        Returns: boolean
      }
      reserve_ai_credit:
        | {
            Args: { p_reason: string; p_user_id: string }
            Returns: {
              remaining_balance: number
            }[]
          }
        | {
            Args: {
              p_reason: string
              p_reservation_id: string
              p_user_id: string
            }
            Returns: number
          }
      verify_numination_worker_token: {
        Args: { p_token: string }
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
