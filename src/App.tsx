import React, { useEffect } from 'react';
import { Agentation } from 'agentation';
import { useAuthStore } from './application/store/authStore';
import AppRoutes from './presentation/routes';

export const App: React.FC = () => {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      <AppRoutes />
      {import.meta.env.DEV && (
        <Agentation
          endpoint="http://localhost:4747"
          onSessionCreated={(sessionId) => {
            console.log("Agentation session started:", sessionId);
          }}
        />
      )}
    </>
  );
};

export default App;
