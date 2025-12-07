import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  Globe,
  Smartphone,
  Search,
  ShoppingCart,
  Calendar,
  BarChart3,
  Mail,
  Shield,
  Headphones,
  ArrowRight,
} from 'lucide-react';

const services = [
  {
    icon: Globe,
    title: 'Création de Sites Vitrine',
    description: 'Sites web élégants pour présenter votre activité et vos services. Design moderne, responsive et optimisé.',
    features: ['Design sur mesure', 'Responsive mobile', 'Formulaire de contact', 'Optimisation SEO'],
  },
  {
    icon: ShoppingCart,
    title: 'Sites E-commerce',
    description: 'Boutiques en ligne complètes avec paiement sécurisé, gestion de stock et tableau de bord.',
    features: ['Paiement sécurisé', 'Gestion des stocks', 'Suivi commandes', 'Multi-devises'],
  },
  {
    icon: Calendar,
    title: 'Systèmes de Réservation',
    description: 'Solutions de réservation en ligne pour restaurants, salons, coachs et professionnels de santé.',
    features: ['Calendrier interactif', 'Notifications auto', 'Rappels SMS/Email', 'Gestion créneaux'],
  },
  {
    icon: Search,
    title: 'Référencement SEO',
    description: 'Optimisation pour les moteurs de recherche afin d\'augmenter votre visibilité en ligne.',
    features: ['Audit SEO complet', 'Optimisation on-page', 'Stratégie de contenu', 'Suivi positions'],
  },
  {
    icon: Smartphone,
    title: 'Applications Web',
    description: 'Applications web progressives (PWA) performantes et accessibles sur tous les appareils.',
    features: ['Interface intuitive', 'Mode hors-ligne', 'Notifications push', 'Installation app'],
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reporting',
    description: 'Tableaux de bord personnalisés pour suivre les performances de votre site et vos KPIs.',
    features: ['Statistiques en temps réel', 'Rapports automatisés', 'Conversion tracking', 'Heatmaps'],
  },
  {
    icon: Mail,
    title: 'Emails Professionnels',
    description: 'Configuration d\'adresses email professionnelles liées à votre nom de domaine.',
    features: ['Emails @votresite.com', 'Webmail inclus', 'Antispam', 'Support technique'],
  },
  {
    icon: Shield,
    title: 'Maintenance & Sécurité',
    description: 'Services de maintenance, mises à jour de sécurité et sauvegardes régulières.',
    features: ['Mises à jour régulières', 'Sauvegardes quotidiennes', 'Monitoring 24/7', 'Support prioritaire'],
  },
  {
    icon: Headphones,
    title: 'Support & Formation',
    description: 'Accompagnement personnalisé et formation à l\'utilisation de votre site web.',
    features: ['Formation admin', 'Documentation', 'Support email', 'Visioconférence'],
  },
];

export default function Services() {
  return (
    <Layout>
      {/* Hero */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute inset-0 bg-radial-gradient" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">
              Nos <span className="gradient-text">Services</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Des solutions complètes pour développer votre présence en ligne. 
              De la création à la maintenance, nous vous accompagnons à chaque étape.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group p-8 rounded-2xl bg-card border border-border card-glow"
              >
                <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <service.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                
                <h3 className="font-display text-xl font-semibold mb-3">
                  {service.title}
                </h3>
                
                <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
                  {service.description}
                </p>
                
                <ul className="space-y-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-card/50 border-y border-border">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Besoin d'un service sur mesure ?
            </h2>
            <p className="text-muted-foreground mb-8">
              Contactez-nous pour discuter de votre projet. 
              Nous créons des solutions adaptées à vos besoins spécifiques.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/devis">
                <Button variant="hero" size="lg">
                  Demander un devis
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/offres">
                <Button variant="outline" size="lg">
                  Voir nos offres
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
