export interface Bill {
  id: number;
  description: string;
  gst: number;
  mrp: number;
  discount: number;
  quantity: number;
  netAmount: number;
  orderDate: string; // Spring Boot OffsetDateTime serializes as an ISO-8601 string
}

// Used when sending a POST request (before the database assigns an ID)
export type NewBill = Omit<Bill, 'id'>;
