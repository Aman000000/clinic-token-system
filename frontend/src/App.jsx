import { useState, useEffect } from "react";
import "./App.css";


function App({ user, onLogout, onSessionExpired }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [patients, setPatients] = useState([]);
  const [name, setName] = useState("");

  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const registerPatient = async (e) => {

    e.preventDefault();

    try {

      const response = await authFetch(
        "http://localhost:8000/patients",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            name,
            age: Number(age),
            phone
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage(
        `Patient registered! Token Number: ${data.tokenNumber}`
      );

      setName("");
      setAge("");
      setPhone("");

      await fetchPatients();

    } catch (error) {

      console.error("Registration Error:", error);
      setMessage(error.message);

    }
  };

  const authFetch = async (url, options = {}) => {

    const response = await fetch(url, {

      ...options,

      credentials: "include"

    });

    if (response.status === 401) {

      onSessionExpired();

      throw new Error(
        "Session expired. Please login again"
      );

    }

    return response;
  };

  const fetchPatients = async () => {

    try {

      const response = await authFetch(
        "http://localhost:8000/patients"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }

      const data = await response.json();

      setPatients(data);

    } catch (error) {

      console.log(error.message);

    }
  };

  useEffect(() => {

    fetchPatients();

    const interval = setInterval(() => {

      fetchPatients();

    }, 5000);

    return () => clearInterval(interval);

  }, []);

  const updateStatus = async (id, status) => {

    try {

      const response = await authFetch(
        `http://localhost:8000/patients/${id}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setMessage("Patient status updated successfully");

      await fetchPatients();

    } catch (error) {

      console.error(error);
      setMessage(error.message);

    }
  };

  const deletePatient = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      const response = await authFetch(
        `http://localhost:8000/patients/${id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete patient");
      }

      setMessage("Patient deleted successfully");

      await fetchPatients();

    } catch (error) {

      console.error(error);
      setMessage(error.message);

    }
  };

  const callNextPatient = async () => {

    const currentPatient = patients.find(
      (patient) => patient.status === "In Progress"
    );

    if (currentPatient) {

      setMessage("Please complete the current consultation first");
      return;

    }

    const nextPatient = patients.find(
      (patient) => patient.status === "Waiting"
    );

    if (!nextPatient) {

      setMessage("No waiting patients");
      return;

    }

    await updateStatus(nextPatient._id, "In Progress");

  };

  const totalPatients = patients.length;

  const waitingPatients = patients.filter(
    (patient) => patient.status === "Waiting"
  ).length;

  const inProgressPatients = patients.filter(
    (patient) => patient.status === "In Progress"
  ).length;

  const completedPatients = patients.filter(
    (patient) => patient.status === "Completed"
  ).length;

  const currentPatient = patients.find(
    (patient) => patient.status === "In Progress"
  );

  const nextPatient = patients.find(
    (patient) => patient.status === "Waiting"
  );

  const filteredPatients = patients.filter((patient) => {

    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      patient.name.toLowerCase().includes(searchText) ||
      patient.phone.includes(searchText) ||
      String(patient.tokenNumber).includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      patient.status === statusFilter;

    return matchesSearch && matchesStatus;

  });
  return (


    <div className="container">
      <header className="header">

        <div>

          <h1>ClinicCare</h1>

          <p>Patient & Token Management System</p>

        </div>

        <div className="user-profile">

          <h3>Welcome, {user.name}</h3>

          <p>Role: {user.role.toUpperCase()}</p>

          <button onClick={onLogout}>
            Logout
          </button>

        </div>

      </header>

      <div className="dashboard">

        <div className="stat-card">
          <h3>Total Patients</h3>
          <h2>{totalPatients}</h2>
        </div>

        <div className="stat-card">
          <h3>Waiting Patients</h3>
          <h2>{waitingPatients}</h2>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <h2>{inProgressPatients}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <h2>{completedPatients}</h2>
        </div>

      </div>

      <div className="token-display">

        <div className="current-token">

          <h3>Now Serving</h3>

          <h1>
            {currentPatient
              ? currentPatient.tokenNumber
              : "--"}
          </h1>

          <p>
            {currentPatient
              ? "Consultation in Progress"
              : "No Active Consultation"}
          </p>

        </div>

        <div className="next-token">

          <h3>Next Token</h3>

          <h1>
            {nextPatient
              ? nextPatient.tokenNumber
              : "--"}
          </h1>

          <p>Waiting for Consultation</p>

        </div>

      </div>

      <h2>Register Patient</h2>

      <form onSubmit={registerPatient}>

        <input
          type="text"
          placeholder="Patient Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          min="0"
          required
        />

        <input
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          pattern="[0-9]{10}"
          required
        />

        <button type="submit">
          Generate Token
        </button>

      </form>

      <p>{message}</p>

      <h2>Registered Patients</h2>

      <button onClick={callNextPatient}>
        Call Next Patient
      </button>

      <div className="filter-section">

        <input
          type="text"
          placeholder="Search by name, phone or token"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >

          <option value="All">All Patients</option>

          <option value="Waiting">Waiting</option>

          <option value="In Progress">In Progress</option>

          <option value="Completed">Completed</option>

        </select>

        <button onClick={() => {
          setSearch("");
          setStatusFilter("All");
        }}>
          Reset Filters
        </button>

      </div>

      <div className="table-wrapper">
        <table>

          <thead>
            <tr>
              <th>Token Number</th>
              <th>Name</th>
              <th>Age</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredPatients.map((patient) => (

              <tr key={patient._id}>

                <td>{patient.tokenNumber}</td>
                <td>{patient.name}</td>
                <td>{patient.age}</td>
                <td>{patient.phone}</td>
                <td>{patient.status}</td>

                <td>

                  {patient.status === "Waiting" && (

                    <button
                      onClick={() =>
                        updateStatus(patient._id, "In Progress")
                      }
                    >
                      Start Consultation
                    </button>

                  )}

                  {patient.status === "In Progress" && (

                    <button
                      onClick={() =>
                        updateStatus(patient._id, "Completed")
                      }
                    >
                      Complete Consultation
                    </button>

                  )}

                  {patient.status === "Completed" && (
                    <span>Completed</span>
                  )}

                  {user.role === "admin" && (

                    <button
                      onClick={() => deletePatient(patient._id)}
                      style={{
                        backgroundColor: "red",
                        color: "white",
                        marginLeft: "10px"
                      }}
                    >
                      Delete
                    </button>

                  )}

                </td>

              </tr>

            ))}

          </tbody>

        </table>
      </div>

    </div>
  );
}

export default App;