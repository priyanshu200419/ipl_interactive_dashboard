import React, { useMemo, useState } from "react";
import { players } from "./data/players";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from "recharts";
import { Trophy, IndianRupee, Users, TrendingUp } from "lucide-react";
import "./App.css";

const teams = ["All", ...new Set(players.map((p) => p.team))];
const roles = ["All", ...new Set(players.map((p) => p.role))];

function calculateValueScore(player) {
  const battingScore = player.runs * 0.45 + player.strikeRate * 1.5;
  const bowlingScore = player.wickets * 25 - player.economy * 5;
  const totalScore = battingScore + Math.max(bowlingScore, 0);
  return Number((totalScore / Number(player.price)).toFixed(2));
}

function App() {
  const [selectedTeam, setSelectedTeam] = useState("All");
  const [selectedRole, setSelectedRole] = useState("All");

  const data = useMemo(() => {
    return players
      .map((p) => ({
        ...p,
        valueScore: calculateValueScore(p),
      }))
      .filter((p) => selectedTeam === "All" || p.team === selectedTeam)
      .filter((p) => selectedRole === "All" || p.role === selectedRole);
  }, [selectedTeam, selectedRole]);

  const totalSpend = data.reduce((sum, p) => sum + Number(p.price), 0);

  const avgValue =
    data.length > 0
      ? data.reduce((sum, p) => sum + p.valueScore, 0) / data.length
      : 0;

  const bestValue = [...data].sort((a, b) => b.valueScore - a.valueScore)[0];

  const teamSpend = Object.values(
    players.reduce((acc, p) => {
      acc[p.team] = acc[p.team] || { team: p.team, spend: 0 };
      acc[p.team].spend += Number(p.price);
      return acc;
    }, {})
  );

  const roleData = Object.values(
    data.reduce((acc, p) => {
      acc[p.role] = acc[p.role] || { name: p.role, value: 0 };
      acc[p.role].value++;
      return acc;
    }, {})
  );

  return (
    <div className="dashboard">
      <header>
        <h1>IPL Auction Analytics Dashboard</h1>
        <p>Analyze all IPL playing XI players, team spending and value score</p>
      </header>

      <section className="filters">
        <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)}>
          {teams.map((team) => (
            <option key={team}>{team}</option>
          ))}
        </select>

        <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
          {roles.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </select>
      </section>

      <section className="cards">
        <div className="card">
          <IndianRupee />
          <h3>Total Spend</h3>
          <h2>₹{totalSpend.toFixed(1)} Cr</h2>
        </div>

        <div className="card">
          <Users />
          <h3>Total Players</h3>
          <h2>{data.length}</h2>
        </div>

        <div className="card">
          <TrendingUp />
          <h3>Average Value Score</h3>
          <h2>{avgValue.toFixed(2)}</h2>
        </div>

        <div className="card">
          <Trophy />
          <h3>Best Value Player</h3>
          <h2>{bestValue?.name || "N/A"}</h2>
        </div>
      </section>

      <section className="charts">
        <div className="chart-card">
          <h2>Team Spending</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={teamSpend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="team" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="spend" fill="#e63946" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Role Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={roleData} dataKey="value" nameKey="name" outerRadius={100} label>
                {roleData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={["#e63946", "#457b9d", "#2a9d8f", "#f4a261"][index % 4]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full">
          <h2>Price vs Value Score</h2>
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart>
              <CartesianGrid />
              <XAxis dataKey="price" name="Price" unit=" Cr" />
              <YAxis dataKey="valueScore" name="Value Score" />
              <Tooltip cursor={{ strokeDasharray: "3 3" }} />
              <Scatter name="Players" data={data} fill="#1d3557" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="table-section">
        <h2>Player Analytics Table</h2>

        <table>
          <thead>
            <tr>
              <th>Player</th>
              <th>Team</th>
              <th>Role</th>
              <th>Price</th>
              <th>Runs</th>
              <th>Wickets</th>
              <th>SR</th>
              <th>Economy</th>
              <th>Value Score</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {data.map((p) => (
              <tr key={`${p.team}-${p.name}`}>
                <td>{p.name}</td>
                <td>{p.team}</td>
                <td>{p.role}</td>
                <td>₹{p.price} Cr</td>
                <td>{p.runs}</td>
                <td>{p.wickets}</td>
                <td>{p.strikeRate}</td>
                <td>{p.economy || "-"}</td>
                <td>{p.valueScore}</td>
                <td>
                  <span className={p.valueScore > 45 ? "good" : "bad"}>
                    {p.valueScore > 45 ? "Best Value" : "Expensive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default App;