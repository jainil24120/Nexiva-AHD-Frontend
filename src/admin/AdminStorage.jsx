import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import "../styles/adminStorage.css";

export default function AdminStorage() {

    const [size, setSize] = useState("0 KB");
    const [patients, setPatients] = useState(0);
    const [doctors, setDoctors] = useState(0);
    const [hospitals, setHospitals] = useState(0);

    useEffect(() => {

        let total = 0;

        Object.keys(localStorage).forEach(key => {

            const item = localStorage.getItem(key);

            if (item) {
                total += item.length;
            }

        });

        setSize((total / 1024).toFixed(2) + " KB");

        // Fetch counts from API
        (async () => {
            try {
                const res = await api.get("/admin/stats");
                const d = res.data.data;
                setHospitals(d.hospitals || 0);
                setDoctors(d.doctors || 0);
                setPatients(d.patients || 0);
            } catch (err) {
                console.warn("API /admin/stats failed:", err);
            }
        })();

    }, []);


    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h1>Storage Monitor</h1>


                <div className="storage-cards">

                    <div className="storage-card">
                        <p>Total Local Storage Used</p>
                        <h2>{size}</h2>
                    </div>

                    <div className="storage-card">
                        <p>Total Hospitals</p>
                        <h2>{hospitals}</h2>
                    </div>

                    <div className="storage-card">
                        <p>Total Doctors</p>
                        <h2>{doctors}</h2>
                    </div>

                    <div className="storage-card">
                        <p>Total Patients</p>
                        <h2>{patients}</h2>
                    </div>

                </div>


                <div className="storage-bar-box">

                    <h3>Storage Usage</h3>

                    <div className="storage-bar">

                        <div className="storage-fill"></div>

                    </div>

                    <p>LocalStorage capacity approx 5MB</p>

                </div>


                <div className="storage-table">

                    <h3>Storage Details</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>Data Type</th>
                                <th>Count</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td>Hospitals</td>
                                <td>{hospitals}</td>
                            </tr>

                            <tr>
                                <td>Doctors</td>
                                <td>{doctors}</td>
                            </tr>

                            <tr>
                                <td>Patients</td>
                                <td>{patients}</td>
                            </tr>

                        </tbody>

                    </table>

                </div>


            </div>

        </div>

    );

}