import { useEffect, useState } from "react";
import api from "../services/api.js";
import Loading from "../components/Loading.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

const ActivityPage = () => {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrades = async () => {
      try {
        const { data } = await api.get("/api/trades");
        setTrades(data.trades || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTrades();
  }, []);

  if (loading) return <Loading />;

  return (
    <div>
      <h2 className="mb-4">Activity</h2>
      <ErrorAlert message={error} />
      {trades.length === 0 ? (
        <p className="text-muted">No trades yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Coin</th>
                <th>Side</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t._id}>
                  <td>{new Date(t.tradedAt).toLocaleString()}</td>
                  <td className="text-capitalize">{t.coinId}</td>
                  <td className={t.side === "buy" ? "text-success" : "text-danger"}>{t.side}</td>
                  <td>{t.quantity}</td>
                  <td>${t.priceAtTrade.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ActivityPage;
