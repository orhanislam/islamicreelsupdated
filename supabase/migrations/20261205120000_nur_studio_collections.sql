-- Nur Studio OS v3.5 — Dedicated Transactional Cloud Collections Store
-- Replaces legacy JSON-in-text storage inside translations_cache with native JSONB,
-- SHA-256 payload checksums, and strict service_role-only Row Level Security.

CREATE TABLE IF NOT EXISTS public.studio_collections (
  collection_key TEXT PRIMARY KEY CHECK (char_length(collection_key) BETWEEN 1 AND 120),
  schema_version INT NOT NULL DEFAULT 3,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  checksum TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS studio_collections_updated_at_idx
  ON public.studio_collections (updated_at DESC);

ALTER TABLE public.studio_collections ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.studio_collections FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.studio_collections TO service_role;

DROP TRIGGER IF EXISTS studio_collections_touch ON public.studio_collections;
CREATE TRIGGER studio_collections_touch
  BEFORE UPDATE ON public.studio_collections
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
