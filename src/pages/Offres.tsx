import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Check, Star, Zap, Crown, ArrowRight } from 'lucide-react';

const offers = [
  {
    name: 'Starter',
    price: '800',
    description: 'Pour artisans & petits commerces',
    delay: '1–2 jours',
    icon: Zap,
    popular: false,
    features: [
      'Site 3–5 pages',
      'Design responsive',
      'Formulaire de contact',
      'Domaine .com (1 an)',
      'Hébergement + SSL',
      '1 révision incluse',
    ],
    color: 'cyan',
  },
  {
    name: 'Business',
    price: '1500',
    description: 'Pour restaurants, salons, coachs',
    delay: '3–4 jours',
    icon: Star,
    popular: true,
    features: [
      'Tout du Starter',
      'Base de données Cloud',
      'Espace admin simple',
      '3 emails professionnels',
      'Analytics intégré',
      'Formulaires connectés',
      '2 révisions incluses',
    ],
    color: 'gradient',
  },
  {
    name: 'Premium',
    price: '2500',
    description: 'Pour boutiques & services haut de gamme',
    delay: '5–7 jours',
    icon: Crown,
    popular: false,
    features: [
      'Tout du Business',
      'Paiement / réservation',
      'Blog / actualités',
      'Maintenance 3 mois',
      'Formation 1h incluse',
      'Support prioritaire',
      'Backups automatiques',
    ],
    color: 'purple',
  },
];

export default function Offres() {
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
              Nos <span className="gradient-text">Offres</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Des formules adaptées à chaque besoin et budget. 
              Choisissez celle qui correspond le mieux à votre projet.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {offers.map((offer, index) => (
              <motion.div
                key={offer.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative p-8 rounded-3xl border ${
                  offer.popular
                    ? 'bg-card border-primary/50 gradient-border'
                    : 'bg-card border-border'
                } card-glow`}
              >
                {offer.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1.5 rounded-full text-xs font-semibold gradient-bg text-primary-foreground">
                      Le plus populaire
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    offer.popular ? 'gradient-bg' : 'bg-secondary'
                  }`}>
                    <offer.icon className={`w-6 h-6 ${
                      offer.popular ? 'text-primary-foreground' : 'text-primary'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">{offer.name}</h3>
                    <p className="text-xs text-muted-foreground">{offer.description}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold">{offer.price}</span>
                    <span className="text-muted-foreground">€</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Délai : {offer.delay}
                  </p>
                </div>

                <ul className="space-y-3 mb-8">
                  {offer.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-foreground/90">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link to="/devis" className="block">
                  <Button
                    variant={offer.popular ? 'hero' : 'outline'}
                    className="w-full"
                    size="lg"
                  >
                    Choisir cette offre
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ / Additional Info */}
      <section className="py-24 bg-card/50 border-y border-border">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="font-display text-3xl font-bold text-center mb-12">
              Questions <span className="gradient-text">fréquentes</span>
            </h2>

            <div className="space-y-6">
              {[
                {
                  q: 'Que comprend exactement le prix affiché ?',
                  a: 'Le prix comprend la création complète du site, le design, le développement, l\'hébergement pour la première année, le certificat SSL et le nom de domaine.',
                },
                {
                  q: 'Puis-je passer d\'une offre à une autre ?',
                  a: 'Oui, vous pouvez upgrader votre offre à tout moment. Nous vous accompagnons dans l\'évolution de votre site.',
                },
                {
                  q: 'Quels sont les coûts récurrents ?',
                  a: 'Après la première année, l\'hébergement et le domaine sont renouvelés à partir de 15€/mois selon votre formule.',
                },
                {
                  q: 'Proposez-vous des facilités de paiement ?',
                  a: 'Oui, nous proposons un paiement en 2 ou 3 fois sans frais pour les offres Business et Premium.',
                },
              ].map((faq, i) => (
                <div key={i} className="p-6 rounded-2xl bg-card border border-border">
                  <h4 className="font-display font-semibold mb-2">{faq.q}</h4>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Besoin d'une offre personnalisée ?
            </h2>
            <p className="text-muted-foreground mb-8">
              Votre projet est unique ? Demandez un devis sur mesure 
              et recevez une proposition adaptée à vos besoins.
            </p>
            <Link to="/devis">
              <Button variant="hero" size="lg">
                Demander un devis personnalisé
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
