import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';
import {
  FileText,
  User as UserIcon,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Building2,
  Mail,
  Phone,
  Save,
  Edit2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Devis {
  id: string;
  company_name: string;
  activity: string;
  status: string;
  created_at: string;
  budget: string | null;
}

interface Profile {
  id: string;
  full_name: string | null;
  company_name: string | null;
  phone: string | null;
}

export default function ClientDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [devis, setDevis] = useState<Devis[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPhone, setEditPhone] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session?.user) {
          navigate('/auth');
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session?.user) {
        navigate('/auth');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (profileData) {
        setProfile(profileData);
        setEditPhone(profileData.phone || '');
      }

      // Fetch devis
      const { data: devisData } = await supabase
        .from('devis')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (devisData) setDevis(devisData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'Déconnexion',
      description: 'À bientôt !',
    });
    navigate('/');
  };

  const handleUpdatePhone = async () => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ phone: editPhone || null })
        .eq('user_id', user.id);

      if (error) throw error;

      setProfile(prev => prev ? { ...prev, phone: editPhone || null } : null);
      setIsEditingProfile(false);
      toast({
        title: 'Profil mis à jour',
        description: 'Votre numéro de téléphone a été enregistré.',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour le profil.',
        variant: 'destructive',
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'approved':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvé';
      case 'rejected':
        return 'Refusé';
      case 'in_progress':
        return 'En cours';
      case 'completed':
        return 'Terminé';
      default:
        return status;
    }
  };

  // Get unique companies from devis
  const companies = devis.map((d, index) => ({
    number: index + 1,
    name: d.company_name,
    activity: d.activity,
  }));

  if (loading) {
    return (
      <Layout>
        <div className="py-24 flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-muted-foreground">Chargement...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="py-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12"
          >
            <div>
              <h1 className="font-display text-3xl font-bold mb-2">
                Bonjour, <span className="gradient-text">{profile?.full_name || user?.email}</span>
              </h1>
              <p className="text-muted-foreground">
                Bienvenue dans votre espace client
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/devis">
                <Button variant="gradient">
                  <Plus className="w-4 h-4" />
                  Nouveau devis
                </Button>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 rounded-2xl bg-card border border-border"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center">
                    <UserIcon className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold">Mon profil</h3>
                    <p className="text-sm text-muted-foreground">Informations personnelles</p>
                  </div>
                </div>
                {!isEditingProfile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditingProfile(true)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <Mail className="w-4 h-4 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm truncate">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <UserIcon className="w-4 h-4 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Nom</p>
                    <p className="text-sm">{profile?.full_name || '-'}</p>
                  </div>
                </div>

                {isEditingProfile ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="edit-phone" className="text-xs text-muted-foreground">
                        Téléphone
                      </Label>
                      <Input
                        id="edit-phone"
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="06 12 34 56 78"
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleUpdatePhone}>
                        <Save className="w-4 h-4" />
                        Enregistrer
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsEditingProfile(false);
                          setEditPhone(profile?.phone || '');
                        }}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                    <Phone className="w-4 h-4 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Téléphone</p>
                      <p className="text-sm">{profile?.phone || 'Non renseigné'}</p>
                    </div>
                  </div>
                )}

                {/* Companies from devis */}
                {companies.length > 0 && (
                  <div className="pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-3">
                      Entreprises ({companies.length})
                    </p>
                    <div className="space-y-2">
                      {companies.map((company) => (
                        <div
                          key={company.number}
                          className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
                        >
                          <Building2 className="w-4 h-4 text-primary" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                              #{company.number} - {company.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {company.activity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Devis List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 p-6 rounded-2xl bg-card border border-border"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center">
                  <FileText className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold">Mes devis</h3>
                  <p className="text-sm text-muted-foreground">
                    {devis.length} demande{devis.length > 1 ? 's' : ''} de devis
                  </p>
                </div>
              </div>

              {devis.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Vous n'avez pas encore de demande de devis
                  </p>
                  <Link to="/devis">
                    <Button variant="gradient">
                      Faire une demande
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {devis.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-xl bg-secondary/50 border border-border"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{d.company_name}</h4>
                          <p className="text-sm text-muted-foreground mb-2">
                            {d.activity}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>
                              {new Date(d.created_at).toLocaleDateString('fr-FR')}
                            </span>
                            {d.budget && <span>Budget: {d.budget}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border">
                          {getStatusIcon(d.status)}
                          <span className="text-xs font-medium">
                            {getStatusLabel(d.status)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
