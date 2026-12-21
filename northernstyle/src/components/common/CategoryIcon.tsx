import {
  Briefcase,
  Droplets,
  Footprints,
  Glasses,
  Home,
  Layers,
  Nut,
  Scissors,
  Shirt,
  Smile,
  Sparkles,
  Tag,
  Watch,
} from 'lucide-react';

export function CategoryIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  switch (name) {
    case 'Shirt':
      return <Shirt className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Tag':
      return <Tag className={className} />;
    case 'Scissors':
      return <Scissors className={className} />;
    case 'Footprints':
      return <Footprints className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Watch':
      return <Watch className={className} />;
    case 'Glasses':
      return <Glasses className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Smile':
      return <Smile className={className} />;
    case 'Nut':
      return <Nut className={className} />;
    case 'Home':
      return <Home className={className} />;
    default:
      return <Tag className={className} />;
  }
}
