import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function App() {
  const [appointments, setAppointments] = useState([]);
  const [donorName, setDonorName] = useState('');
  const [bloodType, setBloodType] = useState('A+');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [myQrCode, setMyQrCode] = useState(null);
  const [myTicketId, setMyTicketId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // États Intelligence (Smart Check)
  const [isEligible, setIsEligible] = useState(false);
  const [step, setStep] = useState(0);
  const [showSmartCheck, setShowSmartCheck] = useState(true);

  // NOUVEAU : État pour les Logs en direct (Activité)
  const [logs, setLogs] = useState([
    { time: "08:00", text: "Ouverture du centre E-Donnation", type: "info" }
  ]);

  const questions = [
    { text: "Pesez-vous plus de 50 kg ?", required: true },
    { text: "Avez-vous fait un tatouage ou piercing ces 4 derniers mois ?", required: false },
    { text: "Êtes-vous actuellement sous antibiotiques ?", required: false }
  ];

  // Fonction pour ajouter un log
  const addLog = (text, type = "info") => {
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [{ time, text, type }, ...prev].slice(0, 6)); // Garde les 6 derniers
  };

  const handleAnswer = (answer) => {
    const currentQuestion = questions[step];
    if (currentQuestion.required && !answer) { alert("⚠️ Poids insuffisant."); setStep(0); return; }
    if (!currentQuestion.required && answer) { alert("⚠️ Condition médicale bloquante."); setStep(0); return; }
    if (step + 1 < questions.length) setStep(step + 1);
    else { setIsEligible(true); setShowSmartCheck(false); addLog("Un nouveau donneur est éligible ✅", "success"); }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/appointments');
      setAppointments(response.data);
    } catch (error) { console.error(error); }
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/appointments', { donorName, bloodType, appointmentDate });
      setMyQrCode(response.data.appointment.qrCodeData);
      setMyTicketId(response.data.appointment._id);
      setDonorName(''); setBloodType('A+'); setAppointmentDate('');
      fetchAppointments();
      addLog(`Nouveau RDV pris : ${bloodType}`, "primary"); // Log automatique
    } catch (error) { alert("Erreur réservation."); }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/appointments/${id}`, { status: newStatus });
      fetchAppointments();
      addLog(`Don ${newStatus === 'TERMINÉ' ? 'Validé' : 'Refusé'} par l'agent`, newStatus === 'TERMINÉ' ? 'success' : 'danger');
    } catch (error) { alert("Erreur mise à jour"); }
  };

  const deleteAppointment = async (id) => {
    if (window.confirm("Supprimer ?")) {
      try {
        await axios.delete(`http://localhost:5000/api/appointments/${id}`);
        fetchAppointments();
        addLog("Un RDV a été supprimé", "warning");
      } catch (error) { alert("Erreur"); }
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const getStockAlert = (type) => {
    const count = appointments.filter(app => app.bloodType === type && app.status !== 'REFUSÉ').length;
    if (count === 0) return { status: "CRITIQUE", color: "danger" };
    if (count < 3) return { status: "FAIBLE", color: "warning" };
    return { status: "STABLE", color: "success" };
  };

  const getChartData = () => {
    const counts = { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 };
    appointments.forEach(app => { if (app.status !== 'REFUSÉ' && counts[app.bloodType] !== undefined) counts[app.bloodType]++; });
    return Object.keys(counts).map(key => ({ name: key, Dons: counts[key] }));
  };

  const filteredAppointments = appointments.filter(app => 
    app._id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    app.bloodType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const headers = ["Date", "Groupe", "ID", "Statut"];
    const rows = appointments.map(app => [app.appointmentDate, app.bloodType, app._id, app.status]);
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Rapport.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = getChartData();
  const chartColors = ['#dc3545', '#e4606d', '#dc3545', '#e4606d', '#dc3545', '#e4606d', '#dc3545', '#e4606d'];

  return (
    <div className="container-fluid p-4" style={{ backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      
      <div className="row mb-4">
        <div className="col-12 text-center">
          <h1 className="text-danger fw-bold display-5">🩸 E-Donnation</h1>
          <p className="text-muted">Système Intelligent & Sécurisé (Loi 09-08)</p>
        </div>
      </div>

      <div className="row g-4">
        
        {/* ================= GAUCHE : DONNEUR (3 colonnes) ================= */}
        <div className="col-lg-3">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-danger text-white text-center">
              <h5 className="mb-0">🙋‍♂️ Donneur</h5>
            </div>
            <div className="card-body">
              {showSmartCheck ? (
                <div className="text-center py-4">
                  <h6 className="mb-3 text-primary">🤖 Assistant IA</h6>
                  <p className="fw-bold">{questions[step].text}</p>
                  <div className="d-flex justify-content-center gap-2 mt-3">
                    <button onClick={() => handleAnswer(true)} className="btn btn-success btn-sm px-3">OUI</button>
                    <button onClick={() => handleAnswer(false)} className="btn btn-secondary btn-sm px-3">NON</button>
                  </div>
                  <p className="text-muted mt-3 small">Question {step + 1} / {questions.length}</p>
                </div>
              ) : (
                <>
                  <div className="alert alert-success small py-2 text-center">✅ Éligible !</div>
                  <form onSubmit={bookAppointment}>
                    <input type="text" className="form-control mb-2" placeholder="Nom (Privé)" value={donorName} onChange={(e) => setDonorName(e.target.value)} required />
                    <select className="form-select mb-2" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
                      <option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="O-">O-</option>
                    </select>
                    <input type="datetime-local" className="form-control mb-3" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} required />
                    <button type="submit" className="btn btn-danger w-100 fw-bold">Confirmer</button>
                  </form>
                </>
              )}
              {myQrCode && (
                <div className="mt-3 text-center border p-2 rounded">
                  <small className="text-success fw-bold d-block">Réservé !</small>
                  <img src={myQrCode} alt="QR" style={{ width: '100px' }} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= MILIEU : AGENCE (6 colonnes) ================= */}
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">🏥 Supervision</h5>
              <button className="btn btn-sm btn-outline-light py-0" onClick={exportToCSV}>Excel</button>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                 <div className="col-12">
                    <div style={{ width: '100%', height: 180 }}>
                    <ResponsiveContainer>
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{fontSize: 10}} />
                        <YAxis allowDecimals={false} tick={{fontSize: 10}} />
                        <Tooltip />
                        <Bar dataKey="Dons" radius={[4, 4, 0, 0]}>
                          {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={chartColors[index % 2]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    </div>
                 </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-2 bg-light p-2 rounded">
                <span className="fw-bold small">📅 Planning</span>
                <input type="text" className="form-control form-control-sm w-50 border-0 shadow-sm" placeholder="🔍 Scanner..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>

              <div className="table-responsive" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                <table className="table table-hover table-sm align-middle mb-0">
                  <thead className="table-light sticky-top">
                    <tr><th>Gr.</th><th>ID Ticket</th><th>Statut</th><th>Act.</th></tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map(app => (
                      <tr key={app._id}>
                        <td><span className="badge bg-danger">{app.bloodType}</span></td>
                        <td className="text-muted font-monospace small">{app._id.substring(0,6)}...</td>
                        <td><span className={`badge ${app.status === 'TERMINÉ' ? 'bg-success' : 'bg-warning text-dark'}`} style={{fontSize: '0.7rem'}}>{app.status}</span></td>
                        <td>
                          {app.status === 'EN ATTENTE' && <button className="btn btn-sm btn-success py-0 px-1 me-1" onClick={() => updateStatus(app._id, 'TERMINÉ')}>✓</button>}
                          <button className="btn btn-sm btn-outline-danger py-0 px-1" onClick={() => deleteAppointment(app._id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* ================= DROITE : ACTIVITÉ LIVE & INFO (NOUVEAU - 3 colonnes) ================= */}
        <div className="col-lg-3">
          
          {/* Composant 1 : Alertes Stocks */}
          <div className="card shadow-sm border-0 mb-3">
            <div className="card-header bg-warning text-dark text-center">
              <h6 className="mb-0 fw-bold">⚠️ Stocks Critiques</h6>
            </div>
            <div className="card-body p-2">
               <div className="d-flex flex-column gap-2">
                {['O-', 'A+', 'B-'].map(type => {
                  const alert = getStockAlert(type);
                  return (
                    <div key={type} className={`p-2 rounded d-flex justify-content-between align-items-center bg-${alert.color} bg-opacity-10 border border-${alert.color}`}>
                      <span className={`fw-bold text-${alert.color}`}>{type}</span>
                      <span className={`badge bg-${alert.color}`}>{alert.status.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Composant 2 : Fil d'Actualité (Live Feed) */}
          <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white text-center">
              <h6 className="mb-0">📡 Activité en Direct</h6>
            </div>
            <div className="card-body p-0">
              <ul className="list-group list-group-flush">
                {logs.map((log, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-start bg-transparent">
                    <div className="ms-2 me-auto">
                      <div className="small text-muted">{log.time}</div>
                      <span style={{fontSize: '0.85rem'}}>{log.text}</span>
                    </div>
                    <span className={`badge bg-${log.type} rounded-pill`}>•</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Composant 3 : Info Utile */}
           <div className="card shadow-sm border-0 mt-3 bg-info bg-opacity-10">
            <div className="card-body text-center p-3">
              <small className="text-muted d-block mb-1">Besoin d'aide ?</small>
              <h6 className="fw-bold text-info">📞 05 22 00 00 00</h6>
              <small className="text-dark">Support Technique Agence</small>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default App;