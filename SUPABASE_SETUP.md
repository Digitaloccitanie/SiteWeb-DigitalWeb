# Configuration Supabase - Setup du stockage

## Problème identifié

Le formulaire de devis ne peut pas être créé car :
1. Les colonnes `logo_url` et `photo_urls` n'existent pas dans la table `devis`
2. Le bucket de stockage `devis` doit être créé dans Supabase Storage

## Solutions

### 1. Appliquer la migration SQL

Une migration a été créée pour ajouter les colonnes manquantes :
- `supabase/migrations/20251202173043_add_logo_and_photo_urls_to_devis.sql`

**Pour l'appliquer :**

Si vous utilisez Supabase CLI :
```bash
supabase db push
```

Ou appliquez la migration manuellement via le SQL Editor dans votre dashboard Supabase :
```sql
-- Add logo_url and photo_urls columns to devis table
ALTER TABLE public.devis
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS photo_urls TEXT[];

-- Add comment for documentation
COMMENT ON COLUMN public.devis.logo_url IS 'URL du logo téléchargé par le client';
COMMENT ON COLUMN public.devis.photo_urls IS 'Tableau des URLs des photos téléchargées par le client';
```

### 2. Créer le bucket de stockage

Dans votre dashboard Supabase :

1. Allez dans **Storage** (dans le menu de gauche)
2. Cliquez sur **New bucket**
3. Nommez-le : `devis`
4. Configurez les paramètres :
   - **Public bucket** : Cochez cette option (pour permettre l'accès public aux fichiers)
   - **File size limit** : 5242880 (5MB)
   - **Allowed MIME types** : `image/jpeg, image/jpg, image/png, image/webp`

### 3. Configurer les politiques de sécurité (RLS)

Dans le SQL Editor de Supabase, exécutez :

```sql
-- Politique pour permettre à tous d'uploader dans le bucket devis
CREATE POLICY "Allow public uploads to devis bucket"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'devis');

-- Politique pour permettre la lecture publique
CREATE POLICY "Allow public read access to devis bucket"
ON storage.objects
FOR SELECT
USING (bucket_id = 'devis');
```

### 4. Vérifier la configuration

Après avoir appliqué ces changements :

1. Vérifiez que la migration a été appliquée :
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'devis' 
   AND column_name IN ('logo_url', 'photo_urls');
   ```

2. Vérifiez que le bucket existe :
   - Allez dans Storage > Buckets
   - Vous devriez voir le bucket `devis`

3. Testez le formulaire de devis avec un logo et des photos

## Notes importantes

- Les fichiers sont stockés dans les dossiers `logos/` et `photos/` du bucket `devis`
- La taille maximale par fichier est de 5MB
- Les formats acceptés sont : JPG, PNG, WebP

