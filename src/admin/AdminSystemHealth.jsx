import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import "../styles/adminSystemHealth.css";

export default function AdminSystemHealth() {

    const [time, setTime] = useState("");

    useEffect(() => {

        const updateTime = () => {
            const now = new Date();
            setTime(now.toLocaleString());
        };

        updateTime();
        const interval = setInterval(updateTime, 5000);

        return () => clearInterval(interval);

    }, []);

    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>⚡System Health</h2>

                {/* CARDS */}
                <div className="health-cards">

                    <div className="health-card green">
                        <p>🖥 Server Status</p>
                        <h3>Online</h3>
                        <span className="badge">Running Smoothly</span>
                    </div>

                    <div className="health-card blue">
                        <p>💾 Database</p>
                        <h3>Connected</h3>
                        <span className="badge">Stable</span>
                    </div>

                    <div className="health-card orange">
                        <p>🔗 API Status</p>
                        <h3>Running</h3>
                        <span className="badge">Healthy</span>
                    </div>

                    <div className="health-card purple">
                        <p>⏱ Last Check</p>
                        <h3>{time}</h3>
                        <span className="badge">Live</span>
                    </div>

                </div>

                {/* LOGS */}
                <div className="system-logs">

                    <h3>📜 Recent System Logs</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Event</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td>{time}</td>
                                <td>Server heartbeat</td>
                                <td><span className="status ok">OK</span></td>
                            </tr>

                            <tr>
                                <td>{time}</td>
                                <td>Database connection</td>
                                <td><span className="status ok">Stable</span></td>
                            </tr>

                            <tr>
                                <td>{time}</td>
                                <td>API response</td>
                                <td><span className="status ok">Healthy</span></td>
                            </tr>

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );
}