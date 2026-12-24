'use client';
import { useId, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Palette, Ruler, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './ui/sheet';
import type { FilterColor } from '@/lib/catalog-filters';
import styles from './filter-sort-controls.module.css';
interface FilterSortControlsProps {
  sortOption: string; setSortOption: (value: string) => void;
  selectedSize: string; setSelectedSize: (value: string) => void; sizes: string[]; enabledSizes: string[];
  selectedColor: string; setSelectedColor: (value: string) => void; colors: FilterColor[]; enabledColors: string[];
  resultCount: number; children: ReactNode;
}
function SortPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return <div className={styles.sort}><label htmlFor={id}>Ordenar por</label><div className={styles.selectWrap}><select id={id} name="orden" value={value} onChange={event => onChange(event.target.value)}>
    <option value="default">Recomendados</option><option value="newest">Novedades</option>
    <option value="price-asc">Precio: menor a mayor</option><option value="price-desc">Precio: mayor a menor</option><option value="name-asc">Nombre: A–Z</option>
  </select><ChevronDown size={16} aria-hidden="true" /></div></div>;
}
function FilterFields(props: FilterSortControlsProps & { mobile?: boolean; onReset: () => void }) {
  const id = useId();
  return <search className={styles.fields} aria-label="Filtrar productos">
    <div className={styles.panelTitle}><SlidersHorizontal size={21} aria-hidden="true" /><h2>Filtrar productos</h2></div>
    {props.mobile && <div className={styles.mobileSort}><SortPicker value={props.sortOption} onChange={props.setSortOption} /></div>}
    {props.sizes.length > 0 && <fieldset className={styles.section}><legend><Ruler size={20} aria-hidden="true" />Talla</legend><div className={styles.sizes}>
      {['all', ...props.sizes].map(size => <span key={size}><input className={styles.radio} type="radio" name={`${id}-size`} id={`${id}-size-${size}`} value={size} checked={props.selectedSize === size} disabled={size !== 'all' && !props.enabledSizes.includes(size)} onChange={() => props.setSelectedSize(size)} /><label className={styles.chip} htmlFor={`${id}-size-${size}`}>{size === 'all' ? 'Todas' : size}</label></span>)}
    </div></fieldset>}
    {props.colors.length > 0 && <fieldset className={styles.section}><legend><Palette size={20} aria-hidden="true" />Color</legend>
      <div className={styles.allColors}><input className={styles.radio} type="radio" name={`${id}-color`} id={`${id}-color-all`} value="all" checked={props.selectedColor === 'all'} onChange={() => props.setSelectedColor('all')} /><label className={styles.chip} htmlFor={`${id}-color-all`}>Todos</label></div>
      <div className={styles.colors}>{props.colors.map(color => <span key={color.value}>
        <input className={styles.radio} type="radio" name={`${id}-color`} id={`${id}-color-${color.value}`} value={color.value} checked={props.selectedColor === color.value} disabled={!props.enabledColors.includes(color.value)} onChange={() => props.setSelectedColor(color.value)} />
        <label className={styles.colorOption} htmlFor={`${id}-color-${color.value}`}><span className={styles.swatch} style={{ background: color.hex }}><Check size={19} aria-hidden="true" className={['white','beige','yellow','silver','gold'].includes(color.value) ? styles.darkCheck : ''} /></span><span>{color.label}</span></label>
      </span>)}</div>
    </fieldset>}
    {!props.sizes.length && !props.colors.length && <p className={styles.hint}>Esta colección no tiene opciones de talla o color. Puedes ordenar los productos.</p>}
    <button type="button" className={styles.reset} onClick={props.onReset} disabled={props.selectedSize === 'all' && props.selectedColor === 'all' && props.sortOption === 'default'}><RotateCcw size={15} aria-hidden="true" />Limpiar filtros</button>
    <p className={styles.hint}>Las opciones tachadas no tienen stock disponible.</p>
  </search>;
}
export default function FilterSortControls(props: FilterSortControlsProps) {
  const id = useId(); const [showSidebar, setShowSidebar] = useState(false); const [mobileOpen, setMobileOpen] = useState(false);
  const active = Number(props.selectedSize !== 'all') + Number(props.selectedColor !== 'all');
  const reset = () => { props.setSelectedSize('all'); props.setSelectedColor('all'); props.setSortOption('default'); };
  const label = <><SlidersHorizontal size={21} aria-hidden="true" /><span>Filtros</span>{active > 0 && <span className={styles.badge}>{active}</span>}</>;
  return <Sheet open={mobileOpen} onOpenChange={setMobileOpen}><section className={styles.root} aria-label="Catálogo y filtros">
    <div className={styles.toolbar}>
      <button type="button" className={`${styles.filterButton} ${styles.desktopToggle}`} aria-expanded={showSidebar} aria-controls={`${id}-sidebar`} onClick={() => setShowSidebar(value => !value)}>{label}</button>
      <SheetTrigger asChild><button type="button" className={`${styles.filterButton} ${styles.mobileToggle}`}>{label}</button></SheetTrigger>
      <p className={styles.count} role="status" aria-live="polite" aria-atomic="true">{props.resultCount} {props.resultCount === 1 ? 'producto' : 'productos'}</p>
      <div className={styles.desktopSort}><SortPicker value={props.sortOption} onChange={props.setSortOption} /></div>
    </div>
    <div className={`${styles.layout} ${showSidebar ? styles.withSidebar : ''}`}>
      <aside id={`${id}-sidebar`} className={styles.sidebar} hidden={!showSidebar} aria-label="Filtros de la colección"><FilterFields {...props} onReset={reset} /></aside>
      <div className={styles.results}>{props.children}</div>
    </div>
    <SheetContent side="left" className={styles.drawer} overlayClassName={styles.backdrop}>
      <div className={styles.drawerHeader}><SheetTitle>Filtros</SheetTitle><SheetDescription>Encuentra tu talla y color.</SheetDescription><SheetClose asChild><button type="button" className={styles.close} aria-label="Cerrar filtros"><X size={20} aria-hidden="true" /></button></SheetClose></div>
      <div className={styles.drawerScroll}><FilterFields {...props} mobile onReset={reset} /></div>
      <div className={styles.drawerFooter}><SheetClose asChild><button type="button">Ver {props.resultCount} {props.resultCount === 1 ? 'producto' : 'productos'}</button></SheetClose></div>
    </SheetContent>
  </section></Sheet>;
}
