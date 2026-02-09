import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminHome from './AdminHome';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import WorkshopDetail from './pages/WorkshopDetail';
import TestManagement from './pages/TestManagement';
import TestDetail from './pages/TestDetail';
import { AssessmentProvider } from './context/AssessmentContext';
import AccessGateScreen from './components/AccessGateScreen';
import InstructionsScreen from './components/InstructionsScreen';
import AssessmentWizard from './components/AssessmentWizard';
import ReviewSubmitScreen from './components/ReviewSubmitScreen';
import CompletionScreen from './components/CompletionScreen';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AssessmentProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/clients" element={<Clients />} />
          <Route path="/admin/clients/:clientId" element={<ClientDetail />} />
          <Route path="/admin/clients/:clientId/workshops/:workshopId" element={<WorkshopDetail />} />
          <Route path="/admin/tests" element={<TestManagement />} />
          <Route path="/admin/tests/:testId" element={<TestDetail />} />
          <Route path="/admin/assessments" element={<AdminHome />} />

          {/* Assessment Flow Routes */}
          <Route path="/admin/assessments/aoio/access" element={<AccessGateScreen />} />
          <Route path="/admin/assessments/aoio/instructions" element={<InstructionsScreen />} />
          <Route path="/admin/assessments/aoio/quiz" element={<AssessmentWizard />} />
          <Route path="/admin/assessments/aoio/review" element={<ReviewSubmitScreen />} />
          <Route path="/admin/assessments/aoio/complete" element={<CompletionScreen />} />
        </Routes>
      </AssessmentProvider>
    </BrowserRouter>
  );
}

function PlaceholderPage({ title }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      padding: '32px'
    }}>
      <h1 style={{ fontSize: '32px', fontWeight: '600', marginBottom: '16px', color: '#000000' }}>
        {title}
      </h1>
      <p style={{ fontSize: '16px', color: '#737373', marginBottom: '24px' }}>
        This page is under construction
      </p>
      <a href="/admin/assessments" style={{
        padding: '12px 24px',
        backgroundColor: '#dc2626',
        color: '#ffffff',
        borderRadius: '8px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '14px'
      }}>
        Back to Assessments
      </a>
    </div>
  );
}

export default App;
