import React from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Home,
  Shirt,
  ArrowUpRight,
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Home,
  Shirt,
};

export default function CategoryCard({ category, count }) {
  const Icon = ICON_MAP[category.icon] || Smartphone;

  return (
    <Link to={`/products?category=${category.id}`} className="category-card">
      <div className="category-card__icon" style={{ '--cat-accent': category.accent }}>
        <Icon size={24} strokeWidth={1.9} />
      </div>
      <div className="category-card__body">
        <h3>{category.name}</h3>
        <p>{count} sample {count === 1 ? 'item' : 'items'}</p>
      </div>
      <ArrowUpRight size={18} className="category-card__arrow" />
    </Link>
  );
}
