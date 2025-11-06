export interface PricingStrategy {
  preco_recomendado: number;
  faixa_de_preco: {
    min: number;
    max: number;
  };
  justificativa_estrategia: string;
}

export interface ChartData {
  name: string;
  price: number;
  fill: string;
}
