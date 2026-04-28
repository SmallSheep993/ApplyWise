"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type DashboardData = {
  totalApplications: number;
  rejectedCount: number;
  interviewCount: number;
  waitingCount: number;
  responseRate: number;
  interviewConversionRate: number;
  offerRate: number;
  weeklyTrend: Array<{ week: string; count: number }>;
  roleBreakdown: Array<{ name: string; count: number }>;
  sourceBreakdown: Array<{ name: string; count: number }>;
  upcomingReminders: Array<{
    id: string;
    companyName: string;
    roleTitle: string;
    remindAt: string;
    message: string;
  }>;
};

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <h3>{label}</h3>
      <p className="big-number">{value}</p>
    </div>
  );
}

export default function Dashboard({ data }: { data: DashboardData }) {
  return (
    <div className="container">
      <h1>Job Application Tracker Dashboard</h1>
      <p>Track your job search pipeline and performance analytics.</p>

      <div className="grid kpi-grid">
        <KpiCard label="Total Applications" value={data.totalApplications} />
        <KpiCard label="Rejected" value={data.rejectedCount} />
        <KpiCard label="Interviews" value={data.interviewCount} />
        <KpiCard label="Waiting" value={data.waitingCount} />
        <KpiCard label="Response Rate" value={`${data.responseRate}%`} />
        <KpiCard label="Interview Conversion Rate" value={`${data.interviewConversionRate}%`} />
        <KpiCard label="Offer Rate" value={`${data.offerRate}%`} />
      </div>

      <div className="grid layout-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Weekly Application Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Role Type Breakdown</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.roleBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#14b8a6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid layout-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Application Source Breakdown</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.sourceBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Upcoming Follow-up Reminders</h3>
          {data.upcomingReminders.length === 0 ? (
            <p>No pending reminders.</p>
          ) : (
            <ul>
              {data.upcomingReminders.map((item) => (
                <li key={item.id} style={{ marginBottom: 8 }}>
                  <strong>{item.companyName}</strong> - {item.roleTitle}
                  <br />
                  {new Date(item.remindAt).toLocaleString()}
                  <br />
                  {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
