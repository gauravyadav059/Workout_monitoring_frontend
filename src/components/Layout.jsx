import Navbar from './common/Navbar';

const Layout = ({ children, currentView, onViewChange, needsProfileSetup }) => {
  return (
    <div className="app-container">
      <Navbar currentView={currentView} onViewChange={onViewChange} needsProfileSetup={needsProfileSetup} />
      <main className="content-area">
        {children}
      </main>
    </div>
  );
};

export default Layout;
