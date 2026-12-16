-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('requester', 'admin', 'support_staff', 'supervisor');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('Submitted', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed', 'Rejected', 'Reopened');

-- CreateEnum
CREATE TYPE "ResponseVisibility" AS ENUM ('public', 'internal');

-- CreateEnum
CREATE TYPE "ReopenRequestStatus" AS ENUM ('Pending', 'Approved', 'Rejected');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(320) NOT NULL,
    "role" "UserRole" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rotated_from" UUID,
    "rotation" JSONB,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(120) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "priorities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(24) NOT NULL,
    "name" VARCHAR(24) NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "priorities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_number_counters" (
    "year" INTEGER NOT NULL,
    "last_value" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ticket_number_counters_pkey" PRIMARY KEY ("year")
);

-- The counter row is locked and incremented in the inserting transaction.
CREATE FUNCTION allocate_ticket_number() RETURNS VARCHAR(12) LANGUAGE plpgsql AS $$
DECLARE
    ticket_year INTEGER := EXTRACT(YEAR FROM CURRENT_TIMESTAMP)::INTEGER;
    sequence_value INTEGER;
BEGIN
    INSERT INTO "ticket_number_counters" ("year", "last_value")
    VALUES (ticket_year, 1)
    ON CONFLICT ("year") DO UPDATE
      SET "last_value" = "ticket_number_counters"."last_value" + 1
    RETURNING "last_value" INTO sequence_value;
    IF sequence_value > 9999 THEN
      RAISE EXCEPTION 'ticket number capacity exhausted for year %', ticket_year;
    END IF;
    RETURN 'TK-' || ticket_year::TEXT || '-' || LPAD(sequence_value::TEXT, 4, '0');
END;
$$;

-- CreateTable
CREATE TABLE "tickets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_number" VARCHAR(12) NOT NULL DEFAULT allocate_ticket_number(),
    "requester_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "priority_id" UUID NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'Submitted',
    "current_assignee_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_status_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "old_status" "TicketStatus",
    "new_status" "TicketStatus" NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "changed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_assignments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "assigned_to_id" UUID NOT NULL,
    "assigned_by_id" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_responses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "visibility" "ResponseVisibility" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_attachments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "uploader_id" UUID NOT NULL,
    "storage_key" VARCHAR(1024) NOT NULL,
    "file_name" VARCHAR(512) NOT NULL,
    "content_type" VARCHAR(255),
    "size_bytes" BIGINT NOT NULL,
    "checksum" VARCHAR(128),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_resolutions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "resolution_details" TEXT NOT NULL,
    "resolved_by_id" UUID NOT NULL,
    "resolved_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_resolutions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reopen_requests" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ticket_id" UUID NOT NULL,
    "requested_by_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "ReopenRequestStatus" NOT NULL DEFAULT 'Pending',
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reopen_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "actor_id" UUID NOT NULL,
    "action" VARCHAR(120) NOT NULL,
    "entity_type" VARCHAR(120) NOT NULL,
    "entity_id" VARCHAR(120) NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "auth_sessions_token_hash_key" ON "auth_sessions"("token_hash");

-- CreateIndex
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions"("user_id");

-- CreateIndex
CREATE INDEX "auth_sessions_expires_at_idx" ON "auth_sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "priorities_code_key" ON "priorities"("code");

-- CreateIndex
CREATE UNIQUE INDEX "priorities_name_key" ON "priorities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "priorities_sort_order_key" ON "priorities"("sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "tickets_ticket_number_key" ON "tickets"("ticket_number");

-- CreateIndex
CREATE INDEX "tickets_requester_id_idx" ON "tickets"("requester_id");

-- CreateIndex
CREATE INDEX "tickets_status_idx" ON "tickets"("status");

-- CreateIndex
CREATE INDEX "tickets_current_assignee_id_idx" ON "tickets"("current_assignee_id");

-- CreateIndex
CREATE INDEX "tickets_category_id_idx" ON "tickets"("category_id");

-- CreateIndex
CREATE INDEX "tickets_priority_id_idx" ON "tickets"("priority_id");

-- CreateIndex
CREATE INDEX "tickets_created_at_idx" ON "tickets"("created_at");

-- CreateIndex
CREATE INDEX "ticket_status_history_ticket_time_idx" ON "ticket_status_history"("ticket_id", "changed_at");

-- CreateIndex
CREATE INDEX "ticket_assignments_ticket_time_idx" ON "ticket_assignments"("ticket_id", "assigned_at");

-- CreateIndex
CREATE INDEX "ticket_assignments_assigned_to_idx" ON "ticket_assignments"("assigned_to_id");

-- CreateIndex
CREATE INDEX "ticket_responses_visibility_idx" ON "ticket_responses"("ticket_id", "visibility", "created_at");

-- CreateIndex
CREATE INDEX "ticket_attachments_ticket_time_idx" ON "ticket_attachments"("ticket_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_attachments_storage_key_key" ON "ticket_attachments"("storage_key");

-- CreateIndex
CREATE INDEX "ticket_resolutions_ticket_time_idx" ON "ticket_resolutions"("ticket_id", "resolved_at");

-- CreateIndex
CREATE INDEX "reopen_requests_ticket_time_idx" ON "reopen_requests"("ticket_id", "created_at");

-- CreateIndex
CREATE INDEX "reopen_requests_status_time_idx" ON "reopen_requests"("status", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_actor_idx" ON "audit_logs"("actor_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_rotated_from_fkey" FOREIGN KEY ("rotated_from") REFERENCES "auth_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_priority_id_fkey" FOREIGN KEY ("priority_id") REFERENCES "priorities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_current_assignee_id_fkey" FOREIGN KEY ("current_assignee_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_assigned_by_id_fkey" FOREIGN KEY ("assigned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_responses" ADD CONSTRAINT "ticket_responses_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_responses" ADD CONSTRAINT "ticket_responses_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_attachments" ADD CONSTRAINT "ticket_attachments_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_attachments" ADD CONSTRAINT "ticket_attachments_uploader_id_fkey" FOREIGN KEY ("uploader_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_resolutions" ADD CONSTRAINT "ticket_resolutions_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_resolutions" ADD CONSTRAINT "ticket_resolutions_resolved_by_id_fkey" FOREIGN KEY ("resolved_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_requested_by_id_fkey" FOREIGN KEY ("requested_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Priorities are reference data with a stable public order.
INSERT INTO "priorities" ("code", "name", "sort_order") VALUES
  ('LOW', 'Low', 1), ('MEDIUM', 'Medium', 2), ('HIGH', 'High', 3), ('URGENT', 'Urgent', 4);

ALTER TABLE "ticket_attachments" ADD CONSTRAINT "ticket_attachments_size_bytes_nonnegative" CHECK ("size_bytes" >= 0);
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_ticket_number_format_check" CHECK ("ticket_number" ~ '^TK-[0-9]{4}-[0-9]{4}$');
ALTER TABLE "reopen_requests" ADD CONSTRAINT "reopen_requests_review_fields_check" CHECK (
  ("status" = 'Pending' AND "reviewed_by_id" IS NULL AND "reviewed_at" IS NULL)
  OR ("status" IN ('Approved', 'Rejected') AND "reviewed_by_id" IS NOT NULL AND "reviewed_at" IS NOT NULL)
);
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_initial_state_check" CHECK (
  ("old_status" IS NULL AND "new_status" = 'Submitted') OR "old_status" IS NOT NULL
);
CREATE UNIQUE INDEX "ticket_status_history_one_change_per_ticket_time_key"
  ON "ticket_status_history" ("ticket_id", "changed_at");

-- Normalize timestamps in the database even when a caller supplies values.
CREATE FUNCTION set_server_timestamps() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME IN ('users', 'categories', 'priorities', 'tickets') THEN
    IF TG_OP = 'INSERT' THEN
      NEW."created_at" := clock_timestamp();
      NEW."updated_at" := NEW."created_at";
    ELSE
      NEW."created_at" := OLD."created_at";
      NEW."updated_at" := clock_timestamp();
    END IF;
  ELSIF TG_TABLE_NAME = 'auth_sessions' THEN
    IF TG_OP = 'INSERT' THEN
      NEW."created_at" := clock_timestamp();
    ELSE
      NEW."created_at" := OLD."created_at";
      IF OLD."revoked_at" IS NOT NULL AND NEW."revoked_at" IS NULL THEN
        RAISE EXCEPTION 'revoked sessions cannot be restored';
      ELSIF OLD."revoked_at" IS NULL AND NEW."revoked_at" IS NOT NULL THEN
        NEW."revoked_at" := clock_timestamp();
      END IF;
    END IF;
  ELSIF TG_TABLE_NAME = 'ticket_status_history' THEN
    NEW."changed_at" := transaction_timestamp();
  ELSIF TG_TABLE_NAME = 'ticket_assignments' THEN
    NEW."assigned_at" := clock_timestamp();
  ELSIF TG_TABLE_NAME IN ('ticket_responses', 'ticket_attachments', 'audit_logs') THEN
    NEW."created_at" := clock_timestamp();
  ELSIF TG_TABLE_NAME = 'ticket_resolutions' THEN
    NEW."created_at" := clock_timestamp();
    NEW."resolved_at" := clock_timestamp();
  ELSIF TG_TABLE_NAME = 'reopen_requests' THEN
    IF TG_OP = 'INSERT' THEN NEW."created_at" := clock_timestamp(); END IF;
    IF TG_OP = 'UPDATE' AND NEW."status" <> OLD."status" THEN
      NEW."reviewed_at" := transaction_timestamp();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER users_server_timestamps BEFORE INSERT OR UPDATE ON "users" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER categories_server_timestamps BEFORE INSERT OR UPDATE ON "categories" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER priorities_server_timestamps BEFORE INSERT OR UPDATE ON "priorities" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER tickets_server_timestamps BEFORE INSERT OR UPDATE ON "tickets" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER status_history_server_timestamp BEFORE INSERT ON "ticket_status_history" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER assignments_server_timestamp BEFORE INSERT ON "ticket_assignments" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER responses_server_timestamp BEFORE INSERT ON "ticket_responses" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER attachments_server_timestamp BEFORE INSERT ON "ticket_attachments" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER resolutions_server_timestamps BEFORE INSERT ON "ticket_resolutions" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER reopen_requests_server_timestamps BEFORE INSERT OR UPDATE ON "reopen_requests" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER audit_server_timestamp BEFORE INSERT ON "audit_logs" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();
CREATE TRIGGER sessions_server_timestamp BEFORE INSERT OR UPDATE ON "auth_sessions" FOR EACH ROW EXECUTE FUNCTION set_server_timestamps();

CREATE FUNCTION reject_append_only_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = '55000';
END;
$$;
CREATE TRIGGER status_history_append_only BEFORE UPDATE OR DELETE ON "ticket_status_history" FOR EACH ROW EXECUTE FUNCTION reject_append_only_mutation();
CREATE TRIGGER assignments_append_only BEFORE UPDATE OR DELETE ON "ticket_assignments" FOR EACH ROW EXECUTE FUNCTION reject_append_only_mutation();
CREATE TRIGGER responses_append_only BEFORE UPDATE OR DELETE ON "ticket_responses" FOR EACH ROW EXECUTE FUNCTION reject_append_only_mutation();
CREATE TRIGGER resolutions_append_only BEFORE UPDATE OR DELETE ON "ticket_resolutions" FOR EACH ROW EXECUTE FUNCTION reject_append_only_mutation();
CREATE TRIGGER audit_logs_append_only BEFORE UPDATE OR DELETE ON "audit_logs" FOR EACH ROW EXECUTE FUNCTION reject_append_only_mutation();

CREATE FUNCTION guard_reopen_request() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD."status" <> 'Pending' OR NEW."ticket_id" <> OLD."ticket_id"
       OR NEW."requested_by_id" <> OLD."requested_by_id" OR NEW."reason" <> OLD."reason"
       OR NEW."status" NOT IN ('Approved', 'Rejected') THEN
      RAISE EXCEPTION 'reopen request decisions are one-way and immutable';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER reopen_request_transition_guard BEFORE UPDATE ON "reopen_requests" FOR EACH ROW EXECUTE FUNCTION guard_reopen_request();

CREATE FUNCTION guard_ticket_status_transition() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW."status" IS DISTINCT FROM OLD."status" THEN
    IF OLD."status" = 'Closed' AND NOT (
      NEW."status" = 'Reopened' AND EXISTS (
        SELECT 1 FROM "reopen_requests" rr
        WHERE rr."ticket_id" = NEW."id" AND rr."status" = 'Approved'
          AND rr."reviewed_at" = transaction_timestamp()
      )
    ) THEN
      RAISE EXCEPTION 'closed tickets can only be reopened by an approved request';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER ticket_status_transition_guard BEFORE UPDATE OF "status" ON "tickets" FOR EACH ROW EXECUTE FUNCTION guard_ticket_status_transition();

-- Deferred checks let a transaction update the ticket and append its history row in either order.
CREATE FUNCTION require_ticket_status_history() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  matching_rows INTEGER;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT count(*) INTO matching_rows FROM "ticket_status_history" h
      WHERE h."ticket_id" = NEW."id" AND h."old_status" IS NULL
        AND h."new_status" = 'Submitted' AND h."changed_at" = transaction_timestamp();
  ELSIF NEW."status" IS DISTINCT FROM OLD."status" THEN
    SELECT count(*) INTO matching_rows FROM "ticket_status_history" h
      WHERE h."ticket_id" = NEW."id" AND h."old_status" = OLD."status"
        AND h."new_status" = NEW."status" AND h."changed_at" = transaction_timestamp();
  ELSE
    RETURN NULL;
  END IF;
  IF matching_rows <> 1 THEN
    RAISE EXCEPTION 'ticket status change requires exactly one matching status history row';
  END IF;
  RETURN NULL;
END;
$$;
CREATE CONSTRAINT TRIGGER ticket_status_history_required
  AFTER INSERT OR UPDATE ON "tickets" DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION require_ticket_status_history();
