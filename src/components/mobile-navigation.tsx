'use client';
import Link from 'next/link';
import { ArrowUpRight, ChevronRight, Shirt, Dumbbell, Backpack, FlaskConical, Gem, Tags, Sparkles } from 'lucide-react';
import { navLinks } from '@/lib/data';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import styles from './mobile-navigation.module.css';
const sections = [
  { icon: Shirt, description: 'Ropa para entrenar y para el día a día' },
  { icon: Dumbbell, description: 'Prendas para cada entrenamiento' },
  { icon: Backpack, description: 'Todo lo que llevas contigo' },
  { icon: FlaskConical, description: 'Nutrición y rendimiento' },
  { icon: Gem, description: 'Detalles que hacen la diferencia' },
  { icon: Tags, description: 'Encuentra tus marcas favoritas' },
  { icon: Sparkles, description: 'Colecciones y personajes' },
];
const brandColors: Record<string, string> = {
  YoungLA: '#f87171', Gymshark: '#38bdf8', 'Darc Sport': '#fb923c', 'Breathe Divinity': '#38bdf8', Dfyne: '#c084fc', 'Dragon Pharma': '#fb7185', RAW: '#4ade80', RGMNT: '#fbbf24', 'Bum Energy': '#facc15', 'Civil Regime': '#f472b6',
};
export default function MobileNavigation({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav className={styles.navigation} aria-label="Categorías de la tienda">
      <p className={styles.eyebrow}>MENÚ PRINCIPAL</p>
      <Accordion type="multiple" className={styles.categories}>
        {navLinks.map((link, index) => {
          const { icon: Icon, description } = sections[index];
          const title = link.title === 'JOYERIA' ? 'Joyería' : link.title;
          const sublinks = link.sublinks?.filter(item => item.title.toLowerCase() !== 'ver todo');
          const isBrands = link.title === 'MARCAS';
          const label = <><span className={styles.icon}><Icon size={21} strokeWidth={1.6} aria-hidden="true" /></span><span className={styles.categoryLabel}><span className={styles.categoryTitle}>{title}</span><span className={styles.description}>{description}</span></span></>;
          if (!sublinks) return <Link key={link.title} href={link.href} prefetch={false} onClick={onNavigate} className={`${styles.category} ${styles.collection}`}>{label}<ArrowUpRight size={20} aria-hidden="true" /></Link>;
          return (
            <AccordionItem key={link.title} value={link.title} className={styles.category}>
              <AccordionTrigger className={styles.categoryTrigger}>{label}</AccordionTrigger>
              <AccordionContent className={styles.categoryContent}>
                <Link href={link.href} prefetch={false} onClick={onNavigate} className={styles.viewAll}><span>Ver {isBrands ? 'todas las marcas' : link.title === 'JOYERIA' ? 'toda la joyería' : `todo en ${title.toLowerCase()}`}</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
                {isBrands ? <ul className={styles.brands}>{sublinks.map(item => <li key={item.href}><Link href={item.href} prefetch={false} onClick={onNavigate} className={styles.brand}><span className={styles.brandDot} style={{ backgroundColor: brandColors[item.title] || '#f87171' }} aria-hidden="true" />{item.title}<ChevronRight size={14} aria-hidden="true" /></Link></li>)}</ul> : (
                  <ul className={styles.subcategories}>
                    {sublinks.map(sublink => <li key={sublink.href}>{sublink.sublinks ? (
                      <Accordion type="multiple"><AccordionItem value={sublink.href} className={styles.subcategory}>
                        <AccordionTrigger className={styles.subcategoryTrigger}>{sublink.title}</AccordionTrigger>
                        <AccordionContent className={styles.subcategoryContent}><ul className={styles.finalLinks}>
                          <li><Link href={sublink.href} prefetch={false} onClick={onNavigate} className={styles.subcategoryAll}>Ver {sublink.title.toLowerCase()}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
                          {sublink.sublinks.map(item => <li key={item.href}><Link href={item.href} prefetch={false} onClick={onNavigate}>{item.title}<ChevronRight size={14} aria-hidden="true" /></Link></li>)}
                        </ul></AccordionContent>
                      </AccordionItem></Accordion>
                    ) : <Link href={sublink.href} prefetch={false} onClick={onNavigate} className={styles.leafLink}>{sublink.title}<ChevronRight size={16} aria-hidden="true" /></Link>}</li>)}
                  </ul>
                )}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
      <div className={styles.footer}><span>ZONA FIT</span><span>GUATEMALA</span></div>
    </nav>
  );
}
