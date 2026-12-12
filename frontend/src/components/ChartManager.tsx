// import { CartesianGrid, Legend, Line, LineChart, XAxis, YAxis } from 'recharts';

// #endregion
// export default function Step1({ data = [] }) {
//   return (
//     <LineChart style={{ width: '100%', aspectRatio: 1.618, maxWidth: 1001 }} responsive data={data}>
//       <CartesianGrid />
//       <Line dataKey="netAmount" name="Net Amount" />
//       <XAxis dataKey="description" />
//       <YAxis />
//       <Legend />
//       <RechartsDevtools />
//     </LineChart>
//   );
// }
//
//
import { useMemo } from 'react';
import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Bill } from '../types/bill';

export default function Step1({ data = [] }: { data?: Bill[] }) {
  // 1. Memoize data formatting so it doesn't recalculate on every render
  const chartData = useMemo(() => {
    return data.map((item) => ({
      ...item,
      shortName:
        item.description?.length > 15
          ? `${item.description.slice(0, 15)}...`
          : item.description,
    }));
  }, [data]);

  if (!chartData.length) return <p>No data available.</p>;

  return (
    <div style={{ width: '100%', maxWidth: 1001, height: 420 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />

          {/* 2. Automatically hide crowded labels & angle them */}
          <XAxis
            dataKey="shortName"
            interval="preserveStartEnd"
            minTickGap={30}
            angle={-25}
            textAnchor="end"
            height={60}
          />

          <YAxis tickFormatter={(val) => `₹${val}`} />
          <Tooltip formatter={(val) => [`₹${val}`, 'Net Amount']} />
          <Legend verticalAlign="top" height={36} />

          {/* 3. Disable animations and dots for fast rendering with large datasets */}
          <Line
            type="monotone"
            dataKey="netAmount"
            name="Net Amount"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={chartData.length < 50} // Only show dots if dataset is small
            isAnimationActive={false}
          />

          {/* 4. Built-in zoom & pan slider for large datasets */}
          {chartData.length > 15 && (
            <Brush
              dataKey="shortName"
              height={30}
              stroke="#3b82f6"
              startIndex={0}
              endIndex={Math.min(25, chartData.length - 1)} // Show first 25 items by default
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
