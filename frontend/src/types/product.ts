import { Composition } from './composition';

export interface Product {
  id?: number;
  code: string;
  name: string;
  price: number;
  compositions: Composition[];
}
