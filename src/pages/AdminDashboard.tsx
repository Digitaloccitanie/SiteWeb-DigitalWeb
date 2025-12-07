import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';
import {
  FileText,
  Users,
  Mail,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Shield,
} from 'lucide-react';

interface Devis {
  id: string;
  company_name: string;
  activity: string;
  status: string;
  created_at: string;
  budget: string | null;
  user_id: string | null;
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  company_name: string | null;
  created_at: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'devis' | 'clients' | 'messages'>('devis');
  const [devis, setDevis] = useState<Devis[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session?.user) {
          navigate('/auth');
        } else {
          setTimeout(() => checkAdminRole(session.user.id), 0);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session?.user) {
        navigate('/auth');
      } else {
        checkAdminRole(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkAdminRole = async (userId: string) => {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();
    
    if (data) {
      setIsAdmin(true);
      fetchAdminData();
    } else {
      toast({
        title: 'Accès refusé',
        description: 'Vous n\'avez pas les droits administrateur.',
        variant: 'destructive',
      });
      navigate('/espace-client');
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [devisResult, profilesResult, messagesResult] = await Promise.all([
        supabase.from('devis').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      ]);

      if (devisResult.data) setDevis(devisResult.data);
      if (profilesResult.data) setProfiles(profilesResult.data);
      if (messagesResult.data) setMessages(messagesResult.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateDevisStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('devis')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setDevis(devis.map((d) => (d.id === id ? { ...d, status } : d)));
      toast({ title: 'Statut mis à jour' });
    }
  };

  const markMessageAsRead = async (id: string) => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: true })
      .eq('id', id);

    if (!error) {
      setMessages(messages.map((m) => (m.id === id ? { ...m, is_read: true } : m)));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { icon: typeof Clock; color: string; label: string }> = {
      pending: { icon: Clock, color: 'text-yellow-500 bg-yellow-500/10', label: 'En attente' },
      approved: { icon: CheckCircle2, color: 'text-green-500 bg-green-500/10', label: 'Approuvé' },
      rejected: { icon: AlertCircle, color: 'text-red-500 bg-red-500/10', label: 'Refusé' },
      in_progress: { icon: Clock, color: 'text-blue-500 bg-blue-500/10', label: 'En cours' },
      completed: { icon: CheckCircle2, color: 'text-primary bg-primary/10', label: 'Terminé' },
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {config.label}
      </span>
    );
  };

  if (loading || !isAdmin) {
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
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center">
                <Shield className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold">Administration</h1>
                <p className="text-muted-foreground">Tableau de bord administrateur</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[
              { icon: FileText, label: 'Devis', value: devis.length, color: 'gradient-bg' },
              { icon: Users, label: 'Clients', value: profiles.length, color: 'bg-secondary' },
              { icon: Mail, label: 'Messages', value: messages.filter((m) => !m.is_read).length, color: 'bg-secondary' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-card border border-border"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color === 'gradient-bg' ? 'text-primary-foreground' : 'text-primary'}`} />
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {[
              { id: 'devis', label: 'Devis', icon: FileText },
              { id: 'clients', label: 'Clients', icon: Users },
              { id: 'messages', label: 'Messages', icon: Mail },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'gradient' : 'outline'}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-card border border-border"
          >
            {activeTab === 'devis' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Entreprise</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Activité</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Budget</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Statut</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devis.map((d) => (
                      <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/30">
                        <td className="py-3 px-4 font-medium">{d.company_name}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{d.activity}</td>
                        <td className="py-3 px-4 text-sm">{d.budget || '-'}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {new Date(d.created_at).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4">{getStatusBadge(d.status)}</td>
                        <td className="py-3 px-4">
                          <select
                            value={d.status}
                            onChange={(e) => updateDevisStatus(d.id, e.target.value)}
                            className="text-sm bg-secondary border border-border rounded-lg px-2 py-1"
                          >
                            <option value="pending">En attente</option>
                            <option value="approved">Approuvé</option>
                            <option value="rejected">Refusé</option>
                            <option value="in_progress">En cours</option>
                            <option value="completed">Terminé</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {devis.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Aucun devis</p>
                )}
              </div>
            )}

            {activeTab === 'clients' && (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Nom</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Entreprise</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Inscrit le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => (
                      <tr key={p.id} className="border-b border-border/50 hover:bg-secondary/30">
                        <td className="py-3 px-4 font-medium">{p.full_name || '-'}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{p.company_name || '-'}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {new Date(p.created_at).toLocaleDateString('fr-FR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {profiles.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Aucun client</p>
                )}
              </div>
            )}

            {activeTab === 'messages' && (
              <div className="space-y-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border ${
                      m.is_read ? 'bg-secondary/30 border-border' : 'bg-primary/5 border-primary/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h4 className="font-semibold">{m.name}</h4>
                        <p className="text-sm text-muted-foreground">{m.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(m.created_at).toLocaleDateString('fr-FR')}
                        </span>
                        {!m.is_read && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markMessageAsRead(m.id)}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <p className="font-medium text-sm mb-1">{m.subject}</p>
                    <p className="text-sm text-muted-foreground">{m.message}</p>
                  </div>
                ))}
                {messages.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Aucun message</p>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
