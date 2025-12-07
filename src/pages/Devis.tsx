import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Building2,
  Palette,
  Settings,
  Wrench,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const devisSchema = z.object({
  company_name: z.string().min(2, 'Nom requis').max(100),
  activity: z.string().min(2, 'Activité requise').max(200),
  target_clients: z.string().max(500).optional(),
  main_objective: z.string().max(500).optional(),
  preferred_colors: z.string().max(200).optional(),
  reference_sites: z.string().max(500).optional(),
  has_logo: z.boolean().default(false),
  has_photos: z.boolean().default(false),
  logo_file: z.any().optional(),
  photo_files: z.any().optional(),
  pages_needed: z.string().max(500).optional(),
  needs_contact_form: z.boolean().default(false),
  needs_reservation: z.boolean().default(false),
  needs_blog: z.boolean().default(false),
  needs_catalog: z.boolean().default(false),
  needs_payment: z.boolean().default(false),
  domain_name: z.string().max(100).optional(),
  emails_needed: z.number().min(0).max(20).default(0),
  budget: z.string().max(100).optional(),
  deadline: z.string().max(100).optional(),
}).refine(data => !data.has_logo || data.logo_file, {
  message: 'Veuillez télécharger un logo',
  path: ['logo_file']
}).refine(data => !data.has_photos || data.photo_files?.length > 0, {
  message: 'Veuillez télécharger au moins une photo',
  path: ['photo_files']
});

type DevisForm = z.infer<typeof devisSchema>;

const steps = [
  { id: 1, title: 'Entreprise', icon: Building2 },
  { id: 2, title: 'Design', icon: Palette },
  { id: 3, title: 'Fonctionnalités', icon: Settings },
  { id: 4, title: 'Technique', icon: Wrench },
];

export default function Devis() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  const form = useForm<DevisForm>({
    resolver: zodResolver(devisSchema),
    defaultValues: {
      company_name: '',
      activity: '',
      target_clients: '',
      main_objective: '',
      preferred_colors: '',
      reference_sites: '',
      has_logo: false,
      has_photos: false,
      logo_file: undefined,
      photo_files: [],
      pages_needed: '',
      needs_contact_form: false,
      needs_reservation: false,
      needs_blog: false,
      needs_catalog: false,
      needs_payment: false,
      domain_name: '',
      emails_needed: 0,
      budget: '',
      deadline: '',
    },
  });

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        form.setError('logo_file', {
          type: 'custom',
          message: 'Le fichier est trop volumineux (max 5MB)'
        });
        return;
      }
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        form.setError('logo_file', {
          type: 'custom',
          message: 'Format de fichier non supporté. Utilisez JPG, PNG ou WebP.'
        });
        return;
      }
      form.setValue('logo_file', file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Vérifier la taille des fichiers
    const oversized = files.some(file => file.size > MAX_FILE_SIZE);
    if (oversized) {
      form.setError('photo_files', {
        type: 'custom',
        message: 'Un ou plusieurs fichiers dépassent la taille maximale de 5MB'
      });
      return;
    }

    // Vérifier les types de fichiers
    const invalidTypes = files.some(file => !ACCEPTED_IMAGE_TYPES.includes(file.type));
    if (invalidTypes) {
      form.setError('photo_files', {
        type: 'custom',
        message: 'Seuls les fichiers JPG, PNG et WebP sont acceptés'
      });
      return;
    }

    form.setValue('photo_files', files);
    
    // Créer des aperçus
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPhotoPreviews(newPreviews);
  };

  const removePhoto = (index: number) => {
    const newPreviews = [...photoPreviews];
    newPreviews.splice(index, 1);
    setPhotoPreviews(newPreviews);
    
    const currentFiles = form.getValues('photo_files') || [];
    const newFiles = [...currentFiles];
    newFiles.splice(index, 1);
    form.setValue('photo_files', newFiles);
  };

  const uploadFile = async (file: File, path: string) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${path}/${fileName}`;
    
    console.log('Tentative d\'upload vers le bucket: devis');
    console.log('Chemin du fichier:', filePath);
    
    const { data, error } = await supabase.storage
      .from('devis')  // Assurez-vous que c'est le même nom que dans Supabase
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) {
      console.error('Erreur détaillée:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      throw error;
    }

    const { data: urlData } = supabase.storage
      .from('devis')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Erreur complète:', error);
    throw new Error('Échec du téléversement. Vérifiez la console pour plus de détails.');
  }
};

const onSubmit = async (data: DevisForm) => {
    setIsSubmitting(true);
    try {
      let logoUrl = null;
      let photoUrls: string[] = [];
      
      // Upload du logo si présent
      if (data.has_logo && data.logo_file) {
        try {
          logoUrl = await uploadFile(data.logo_file, 'logos');
        } catch (uploadError: any) {
          console.error('Error uploading logo:', uploadError);
          toast({
            title: 'Erreur de téléchargement du logo',
            description: uploadError.message || 'Impossible de télécharger le logo. Veuillez réessayer.',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
      }
      
      // Upload des photos si présentes
      if (data.has_photos && data.photo_files?.length) {
        try {
          for (const file of data.photo_files) {
            const url = await uploadFile(file, 'photos');
            photoUrls.push(url);
          }
        } catch (uploadError: any) {
          console.error('Error uploading photos:', uploadError);
          toast({
            title: 'Erreur de téléchargement des photos',
            description: uploadError.message || 'Impossible de télécharger les photos. Veuillez réessayer.',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
      }

      const { error } = await supabase.from('devis').insert([{
        company_name: data.company_name,
        activity: data.activity,
        target_clients: data.target_clients || null,
        main_objective: data.main_objective || null,
        preferred_colors: data.preferred_colors || null,
        reference_sites: data.reference_sites || null,
        has_logo: data.has_logo,
        logo_url: logoUrl || null,
        has_photos: data.has_photos,
        photo_urls: photoUrls.length > 0 ? photoUrls : null,
        pages_needed: data.pages_needed || null,
        needs_contact_form: data.needs_contact_form,
        needs_reservation: data.needs_reservation,
        needs_blog: data.needs_blog,
        needs_catalog: data.needs_catalog,
        needs_payment: data.needs_payment,
        domain_name: data.domain_name || null,
        emails_needed: data.emails_needed,
        budget: data.budget || null,
        deadline: data.deadline || null,
      }]);
      
      if (error) {
        console.error('Database error:', error);
        throw new Error(error.message || 'Erreur lors de l\'enregistrement du devis');
      }
      
      setIsSubmitted(true);
      toast({
        title: 'Devis envoyé !',
        description: 'Nous vous recontacterons dans les 24h.',
      });
    } catch (error: any) {
      console.error('Error submitting devis:', error);
      toast({
        title: 'Erreur',
        description: error.message || 'Une erreur est survenue. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  if (isSubmitted) {
    return (
      <Layout>
        <section className="py-24 min-h-[70vh] flex items-center">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-lg mx-auto text-center"
            >
              <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-primary-foreground" />
              </div>
              <h1 className="font-display text-3xl font-bold mb-4">
                Devis envoyé avec succès !
              </h1>
              <p className="text-muted-foreground mb-8">
                Merci pour votre demande. Notre équipe analyse votre projet 
                et vous recontactera sous 24h avec une proposition personnalisée.
              </p>
              <Button variant="outline" onClick={() => window.location.href = '/'}>
                Retour à l'accueil
              </Button>
            </motion.div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute inset-0 bg-radial-gradient" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center mb-12"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Demande de <span className="gradient-text">Devis</span>
            </h1>
            <p className="text-muted-foreground">
              Remplissez ce formulaire pour recevoir un devis personnalisé sous 24h.
            </p>
          </motion.div>

          {/* Progress Steps */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 transition-all ${
                      currentStep >= step.id
                        ? 'gradient-bg'
                        : 'bg-secondary'
                    }`}
                  >
                    <step.icon
                      className={`w-5 h-5 ${
                        currentStep >= step.id
                          ? 'text-primary-foreground'
                          : 'text-muted-foreground'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      currentStep >= step.id
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
            <div className="relative mt-4">
              <div className="h-1 bg-secondary rounded-full" />
              <motion.div
                className="absolute top-0 left-0 h-1 gradient-bg rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="pb-24">
        <div className="container mx-auto px-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-2xl mx-auto">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-8 rounded-2xl bg-card border border-border"
            >
              {/* Step 1: Company Info */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-semibold mb-6">
                    Informations sur votre entreprise
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="company_name">Nom de l'entreprise *</Label>
                      <Input
                        id="company_name"
                        {...form.register('company_name')}
                        placeholder="Ex: Boulangerie Martin"
                        className="mt-2"
                      />
                      {form.formState.errors.company_name && (
                        <p className="text-sm text-destructive mt-1">
                          {form.formState.errors.company_name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="activity">Activité précise *</Label>
                      <Input
                        id="activity"
                        {...form.register('activity')}
                        placeholder="Ex: Boulangerie-pâtisserie artisanale"
                        className="mt-2"
                      />
                      {form.formState.errors.activity && (
                        <p className="text-sm text-destructive mt-1">
                          {form.formState.errors.activity.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="target_clients">Clients cibles</Label>
                      <Textarea
                        id="target_clients"
                        {...form.register('target_clients')}
                        placeholder="Ex: Particuliers du quartier, entreprises locales..."
                        className="mt-2"
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="main_objective">Objectif principal du site</Label>
                      <Textarea
                        id="main_objective"
                        {...form.register('main_objective')}
                        placeholder="Ex: Présenter mes produits et permettre la commande en ligne"
                        className="mt-2"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Design */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-semibold mb-6">
                    Design & contenu
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="preferred_colors">Couleurs préférées</Label>
                      <Input
                        id="preferred_colors"
                        {...form.register('preferred_colors')}
                        placeholder="Ex: Bleu, blanc, doré"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="reference_sites">3 sites que vous aimez</Label>
                      <Textarea
                        id="reference_sites"
                        {...form.register('reference_sites')}
                        placeholder="Ex: www.site1.com, www.site2.com, www.site3.com"
                        className="mt-2"
                        rows={3}
                      />
                    </div>

                    <div className="space-y-6">
                      {/* Section Logo */}
                      <div className="space-y-4 p-4 rounded-xl bg-secondary/50 border border-border">
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            id="has_logo"
                            checked={form.watch('has_logo')}
                            onCheckedChange={(checked) => {
                              form.setValue('has_logo', checked as boolean);
                              if (!checked) {
                                form.setValue('logo_file', undefined);
                                setLogoPreview(null);
                              }
                            }}
                          />
                          <Label htmlFor="has_logo" className="cursor-pointer text-base">
                            J'ai déjà un logo
                          </Label>
                        </div>
                        
                        {form.watch('has_logo') && (
                          <div className="mt-2 space-y-2">
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleLogoChange}
                              accept="image/jpeg, image/png, image/webp"
                              className="hidden"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => fileInputRef.current?.click()}
                              className="w-full"
                            >
                              Télécharger le logo
                            </Button>
                            {logoPreview && (
                              <div className="mt-2 flex items-center space-x-4">
                                <div className="relative w-20 h-20">
                                  <img
                                    src={logoPreview}
                                    alt="Aperçu du logo"
                                    className="w-full h-full object-contain rounded-md"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    form.setValue('logo_file', undefined);
                                    setLogoPreview(null);
                                    if (fileInputRef.current) {
                                      fileInputRef.current.value = '';
                                    }
                                  }}
                                  className="text-destructive"
                                >
                                  Supprimer
                                </Button>
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Formats acceptés : JPG, PNG, WebP (max 5MB)
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Section Photos */}
                      <div className="space-y-4 p-4 rounded-xl bg-secondary/50 border border-border">
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            id="has_photos"
                            checked={form.watch('has_photos')}
                            onCheckedChange={(checked) => {
                              form.setValue('has_photos', checked as boolean);
                              if (!checked) {
                                form.setValue('photo_files', []);
                                setPhotoPreviews([]);
                              }
                            }}
                          />
                          <Label htmlFor="has_photos" className="cursor-pointer text-base">
                            J'ai des photos à fournir
                          </Label>
                        </div>
                        
                        {form.watch('has_photos') && (
                          <div className="space-y-4">
                            <input
                              type="file"
                              ref={photoInputRef}
                              onChange={handlePhotoChange}
                              accept="image/jpeg, image/png, image/webp"
                              className="hidden"
                              multiple
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => photoInputRef.current?.click()}
                              className="w-full"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 0v2a1 1 0 01-2 0V5a1 1 0 011-1h6a1 1 0 011 1v2a1 1 0 11-2 0V6H9v1a1 1 0 01-2 0V6H7v1a1 1 0 11-2 0V5z" clipRule="evenodd" />
                              </svg>
                              Parcourir et sélectionner des photos
                            </Button>
                            
                            {photoPreviews.length > 0 && (
                              <div className="mt-4">
                                <h4 className="text-sm font-medium mb-2">Photos sélectionnées :</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                  {photoPreviews.map((preview, index) => (
                                    <div key={index} className="relative group">
                                      <div className="aspect-square overflow-hidden rounded-md border border-border">
                                        <img
                                          src={preview}
                                          alt={`Aperçu ${index + 1}`}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          removePhoto(index);
                                        }}
                                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="Supprimer la photo"
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <path d="M18 6L6 18M6 6l12 12" />
                                        </svg>
                                      </button>
                                    </div>
                                  ))}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                  {photoPreviews.length} photo(s) sélectionnée(s)
                                </p>
                              </div>
                            )}
                            
                            <p className="text-xs text-muted-foreground">
                              Formats acceptés : JPG, PNG, WebP (max 5MB par fichier)
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Features */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-semibold mb-6">
                    Fonctionnalités souhaitées
                  </h2>

                  <div>
                    <Label htmlFor="pages_needed">Pages nécessaires</Label>
                    <Textarea
                      id="pages_needed"
                      {...form.register('pages_needed')}
                      placeholder="Ex: Accueil, À propos, Services, Contact, Galerie..."
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { id: 'needs_contact_form', label: 'Formulaire de contact' },
                      { id: 'needs_reservation', label: 'Réservation en ligne' },
                      { id: 'needs_blog', label: 'Blog / Actualités' },
                      { id: 'needs_catalog', label: 'Catalogue produits' },
                      { id: 'needs_payment', label: 'Paiement en ligne' },
                    ].map((feature) => (
                      <div
                        key={feature.id}
                        className="flex items-center space-x-3 p-4 rounded-xl bg-secondary/50 border border-border"
                      >
                        <Checkbox
                          id={feature.id}
                          checked={form.watch(feature.id as keyof DevisForm) as boolean}
                          onCheckedChange={(checked) =>
                            form.setValue(feature.id as keyof DevisForm, checked as boolean)
                          }
                        />
                        <Label htmlFor={feature.id} className="cursor-pointer">
                          {feature.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Technical */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-semibold mb-6">
                    Informations techniques
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="domain_name">Nom de domaine souhaité</Label>
                      <Input
                        id="domain_name"
                        {...form.register('domain_name')}
                        placeholder="Ex: www.mon-entreprise.com"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="emails_needed">Nombre d'emails pros nécessaires</Label>
                      <Input
                        id="emails_needed"
                        type="number"
                        min={0}
                        max={20}
                        {...form.register('emails_needed', { valueAsNumber: true })}
                        placeholder="Ex: 3"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="budget">Budget estimé</Label>
                      <Input
                        id="budget"
                        {...form.register('budget')}
                        placeholder="Ex: 1000-1500€"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="deadline">Date limite souhaitée</Label>
                      <Input
                        id="deadline"
                        {...form.register('deadline')}
                        placeholder="Ex: Fin janvier 2025"
                        className="mt-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Précédent
                </Button>

                {currentStep < 4 ? (
                  <Button type="button" variant="gradient" onClick={nextStep}>
                    Suivant
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="hero"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        Envoyer ma demande
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </motion.div>
          </form>
        </div>
      </section>
    </Layout>
  );
}
