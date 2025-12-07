-- Add logo_url and photo_urls columns to devis table
ALTER TABLE public.devis
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS photo_urls TEXT[];

-- Add comment for documentation
COMMENT ON COLUMN public.devis.logo_url IS 'URL du logo téléchargé par le client';
COMMENT ON COLUMN public.devis.photo_urls IS 'Tableau des URLs des photos téléchargées par le client';

