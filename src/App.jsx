import { useApp } from './context/AppContext';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import TodaysAir from './components/TodaysAir/TodaysAir';
import FamilyProfile from './components/FamilyProfile/FamilyProfile';
import AIPersonalizedPlan from './components/AIPersonalizedPlan/AIPersonalizedPlan';
import ActionPlan from './components/ActionPlan/ActionPlan';
import IndoorAirHacks from './components/IndoorAirHacks/IndoorAirHacks';
import AskAirCare from './components/AskAirCare/AskAirCare';
import CleanerRoutine from './components/CleanerRoutine/CleanerRoutine';
import Footer from './components/Footer/Footer';
import './App.css';

function DashboardView() {
  return (
    <>
      <Hero />
      <TodaysAir />
      <AIPersonalizedPlan />
    </>
  );
}

function RoutineView() {
  return (
    <>
      <FamilyProfile />
      <AIPersonalizedPlan />
      <CleanerRoutine />
    </>
  );
}

function IndoorView() {
  return <IndoorAirHacks />;
}

function AskView() {
  return <AskAirCare />;
}

export default function App() {
  const { activeTab } = useApp();

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'routine':
        return <RoutineView />;
      case 'indoor':
        return <IndoorView />;
      case 'ask':
        return <AskView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        {renderView()}
      </main>
      <Footer />
    </div>
  );
}
