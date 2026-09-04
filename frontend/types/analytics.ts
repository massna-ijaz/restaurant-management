export interface FinancialOverview {
  start_date: string;
  end_date: string;
  total_revenue: string;
  cogs: string;
  gross_profit: string;
  gross_margin_percent: string;
  operating_expenses: string;
  net_profit: string;
  net_margin_percent: string;
  completed_orders_count: number;
  average_order_value: string;
}

export type MatrixQuadrant =
  | 'Stars (High Volume, High Margin)'
  | 'Plowhorses (High Volume, Low Margin)'
  | 'Puzzles (Low Volume, High Margin)'
  | 'Dogs (Low Volume, Low Margin)';

export interface ProductPerformanceItem {
  menu_item_id: string;
  name: string;
  category_name: string;
  selling_price: string;
  recipe_cost: string;
  packaging_cost: string;
  contribution_margin: string;
  margin_percent: string;
  units_sold: number;
  total_revenue: string;
  total_cogs: string;
  total_margin: string;
  quadrant: MatrixQuadrant;
  suggested_action: string;
}

export interface ProductMatrixResponse {
  start_date: string;
  end_date: string;
  median_units_sold: number;
  median_margin_percent: number;
  items: ProductPerformanceItem[];
}
