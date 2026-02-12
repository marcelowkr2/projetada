export interface ProductionSuggestion {
  productCode: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ProductionReport {
  suggestions: ProductionSuggestion[];
  grandTotalValue: number;
}
