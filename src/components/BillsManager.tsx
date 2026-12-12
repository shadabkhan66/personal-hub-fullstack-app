import axios from 'axios';
import { useEffect, useState } from 'react';
import type { Bill, NewBill } from '../types/bill';
import Step1 from './ChartManager';

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api/bills`;
// const API_BASE_URL = 'http://172.26.154.28:8080/api/bills';
// const API_BASE_URL = 'http://192.168.1.6:8080/api/bills';// have to replace this bad way to using ip , and proper port forwording

export default function BillsManager() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 1. GET ALL BILLS (@GetMapping)
  useEffect(() => {
    const fetchBills = async () => {
      try {
        const response = await axios.get<Bill[]>(API_BASE_URL);
        setBills(response.data);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.message);
        } else {
          setError('Failed to load bills');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, []);

  // 2. CREATE A NEW BILL (@PostMapping)
  const handleAddSampleBill = async () => {
    const payload: NewBill = {
      description: 'Basmati Rice 5kg',
      gst: 5,
      mrp: 600,
      discount: 50,
      quantity: 1,
      netAmount: 550,
      orderDate: new Date().toISOString(), // Matches Java OffsetDateTime
    };

    try {
      const response = await axios.post<Bill>(API_BASE_URL, payload);
      // Add the newly saved bill (with its generated ID) to state
      setBills((prev) => [...prev, response.data]);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(`Error creating bill: ${err.message}`);
      }
    }
  };

  // 3. DELETE A BILL (@DeleteMapping("/{id}"))
  const handleDeleteBill = async (id: number) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      // Remove the deleted bill from state without refetching
      setBills((prev) => prev.filter((bill) => bill.id !== id));
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(`Error deleting bill: ${err.message}`);
      }
    }
  };


  if (loading) return <p>Loading Star Bazaar bills...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h2>Star Bazaar Bills</h2>
      <button onClick={handleAddSampleBill}>+ Add Sample Bill</button>

      <Step1 data={bills} />
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Description</th>
            <th>Qty</th>
            <th>MRP</th>
            <th>Discount</th>
            <th>GST (%)</th>
            <th>Net Amount</th>
            <th>Order Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bills.map((bill) => (
            <tr key={bill.id}>
              <td>{bill.id}</td>
              <td>{bill.description}</td>
              <td>{bill.quantity}</td>
              <td>₹{bill.mrp}</td>
              <td>₹{bill.discount}</td>
              <td>{bill.gst}%</td>
              <td>₹{bill.netAmount}</td>
              <td>{new Date(bill.orderDate).toLocaleDateString('en-IN')}</td>
              <td>
                <button onClick={() => handleDeleteBill(bill.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
