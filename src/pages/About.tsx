import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  Target,
  Heart,
  Lightbulb,
  Users,
  Award,
  Rocket,
  ArrowRight,
} from 'lucide-react';

const values = [
  {
    icon: Heart,
    title: 'Passion',
    description: 'Nous aimons ce que nous faisons et cela se reflète dans chaque projet.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    description: 'Nous utilisons les dernières technologies pour des résultats optimaux.',
  },
  {
    icon: Target,
    title: 'Excellence',
    description: 'Chaque détail compte. Nous visons la perfection dans notre travail.',
  },
  {
    icon: Users,
    title: 'Proximité',
    description: 'Un accompagnement personnalisé tout au long de votre projet.',
  },
];

const milestones = [
  { year: '2022', title: 'Création', description: 'Lancement de DigitalWeb' },
  { year: '2023', title: 'Croissance', description: '50+ projets réalisés' },
  { year: '2024', title: 'Expansion', description: '150+ clients satisfaits' },
  { year: '2025', title: 'Excellence', description: 'Équipe renforcée' },
];

export default function About() {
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
              À <span className="gradient-text">propos</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Découvrez l'équipe passionnée derrière DigitalWeb 
              et notre mission de démocratiser le web professionnel.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-display text-3xl font-bold mb-6">
                Notre <span className="gradient-text">Mission</span>
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Chez DigitalWeb, nous croyons que chaque entreprise mérite 
                une présence en ligne professionnelle et performante, 
                quelle que soit sa taille ou son budget.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Notre mission est de rendre la création de sites web accessible, 
                rapide et abordable, en combinant notre expertise technique avec 
                les dernières technologies du marché.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Notre équipe d'experts accompagne artisans, commerçants et entrepreneurs dans 
                leur transformation digitale, avec un service personnalisé 
                et une qualité irréprochable.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-square rounded-3xl gradient-bg opacity-20 absolute inset-0" />
              <div className="relative p-8 rounded-3xl bg-card border border-border">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: Award, value: '150+', label: 'Projets' },
                    { icon: Users, value: '98%', label: 'Satisfaction' },
                    { icon: Rocket, value: '3 ans', label: 'Expérience' },
                    { icon: Heart, value: '24/7', label: 'Support' },
                  ].map((stat, i) => (
                    <div
                      key={stat.label}
                      className="text-center p-6 rounded-2xl bg-secondary/50"
                    >
                      <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                      <div className="font-display text-2xl font-bold">
                        {stat.value}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-card/50 border-y border-border">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl font-bold mb-4">
              Nos <span className="gradient-text">Valeurs</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Les principes qui guident notre travail au quotidien.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-card border border-border text-center card-glow"
              >
                <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl font-bold mb-4">
              Notre <span className="gradient-text">Histoire</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-border" />
              
              {milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative flex items-center mb-8 ${
                    index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8'}`}>
                    <div className="p-4 rounded-xl bg-card border border-border">
                      <div className="font-display text-2xl font-bold gradient-text mb-1">
                        {milestone.year}
                      </div>
                      <div className="font-semibold mb-1">{milestone.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {milestone.description}
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full gradient-bg border-4 border-background" />
                  
                  <div className="w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-card/50 border-t border-border">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="font-display text-3xl font-bold mb-4">
              Prêt à travailler ensemble ?
            </h2>
            <p className="text-muted-foreground mb-8">
              Discutons de votre projet et voyons comment nous pouvons 
              vous aider à atteindre vos objectifs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button variant="hero" size="lg">
                  Nous contacter
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/devis">
                <Button variant="outline" size="lg">
                  Demander un devis
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
