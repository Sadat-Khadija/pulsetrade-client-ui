import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from "chart.js";
import api from "../services/api.js";
import Loading from "../components/Loading.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const CoinPage = () => {
  const { coinId } = useParams();
  const [coin, setCoin] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [chartRange, setChartRange] = useState(7);
  const [cashBalance, setCashBalance] = useState(0);
  const [quantity, setQuantity] = useState("");
  const [side, setSide] = useState("buy");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setError("");
      setMessage("");
      setLoading(true);
      try {
        const [coinRes, chartRes, portfolioRes] = await Promise.all([
          api.get(`/api/coins/${coinId}`),
          api.get(`/api/coins/${coinId}/chart?days=${chartRange}`),
          api.get("/api/portfolio")
        ]);
        setCoin(coinRes.data.coin);
        setChartData(chartRes.data.chart);
        setCashBalance(portfolioRes.data.cashBalance || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [coinId, chartRange]);

  const handleTrade = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setActionLoading(true);
    try {
      const { data } = await api.post("/api/trades", { coinId, side, quantity: Number(quantity) });
      if (data.cashBalance !== undefined) {
        setCashBalance(data.cashBalance);
      }
      setMessage("Trade executed");
      setQuantity("");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const lineData = useMemo(() => {
    if (!chartData?.prices) return null;
    const labels = chartData.prices.map((p) => new Date(p[0]).toLocaleDateString());
    const data = chartData.prices.map((p) => p[1]);
    return {
      labels,
      datasets: [
        {
          label: "Price (USD)",
          data,
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13,110,253,0.1)",
          tension: 0.2,
          fill: true
        }
      ]
    };
  }, [chartData]);

  if (loading) return <Loading />;

  return (
    <div>
      <h2 className="mb-3 text-capitalize">{coin?.name || coinId}</h2>
      <ErrorAlert message={error} />
      {message && <div className="alert alert-success">{message}</div>}

      {coin && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card shadow-sm mb-3">
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  {coin.image?.thumb && (
                    <img src={coin.image.thumb} alt={coin.name} className="me-2" />
                  )}
                  <div>
                    <div className="fw-semibold">
                      {coin.name} ({coin.symbol?.toUpperCase()})
                    </div>
                    <div className="fs-5 d-flex align-items-center gap-2">
                      ${coin.market_data?.current_price?.usd?.toFixed(2) ?? "-"}
                      {coin.market_data?.price_change_percentage_24h && (
                        <span
                          className={
                            coin.market_data.price_change_percentage_24h >= 0
                              ? "text-success fw-semibold"
                              : "text-danger fw-semibold"
                          }
                        >
                          {coin.market_data.price_change_percentage_24h.toFixed(2)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2 mb-3">
                  {[1, 7, 30, 90].map((range) => (
                    <button
                      key={range}
                      className={`btn btn-sm ${chartRange === range ? "btn-primary" : "btn-outline-primary"}`}
                      onClick={() => setChartRange(range)}
                    >
                      {range === 1 ? "1D" : `${range}D`}
                    </button>
                  ))}
                </div>
                {lineData ? <Line data={lineData} /> : <p>No chart data.</p>}
                <div className="row row-cols-2 row-cols-md-4 g-3 mt-3">
                  <div className="col">
                    <div className="small text-muted">Market Cap</div>
                    <div className="fw-semibold">
                      ${coin.market_data?.market_cap?.usd?.toLocaleString() ?? "-"}
                    </div>
                  </div>
                  <div className="col">
                    <div className="small text-muted">24h Volume</div>
                    <div className="fw-semibold">
                      ${coin.market_data?.total_volume?.usd?.toLocaleString() ?? "-"}
                    </div>
                  </div>
                  <div className="col">
                    <div className="small text-muted">24h High</div>
                    <div className="fw-semibold">
                      ${coin.market_data?.high_24h?.usd?.toFixed(2) ?? "-"}
                    </div>
                  </div>
                  <div className="col">
                    <div className="small text-muted">24h Low</div>
                    <div className="fw-semibold">
                      ${coin.market_data?.low_24h?.usd?.toFixed(2) ?? "-"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Trade</h5>
                <p className="small text-muted mb-1">Cash available: ${cashBalance.toFixed(2)}</p>
                {coin?.market_data?.current_price?.usd && (
                  <p className="small text-muted">
                    At ${coin.market_data.current_price.usd.toFixed(2)}, you can buy up to{" "}
                    {(cashBalance / coin.market_data.current_price.usd || 0).toFixed(6)} {coinId}.
                  </p>
                )}
                <form onSubmit={handleTrade}>
                  <div className="mb-3">
                    <label className="form-label">Side</label>
                    <select
                      className="form-select"
                      value={side}
                      onChange={(e) => setSide(e.target.value)}
                    >
                      <option value="buy">Buy</option>
                      <option value="sell">Sell</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Quantity</label>
                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      step="any"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                  </div>
                  <button className="btn btn-primary w-100" type="submit" disabled={actionLoading}>
                    {actionLoading ? "Submitting..." : "Submit Trade"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoinPage;
