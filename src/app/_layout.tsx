import { Stack, ErrorBoundaryProps } from 'expo-router';
import { ErrorBoundary as ExpoErrorBoundary } from 'expo-router';
import React from 'react';
import { ProjectProvider } from '../features/projects/context/ProjectContext';
import { ErrorBoundary as DomainErrorBoundary } from '../infrastructure/error/ErrorBoundary';
import '../localization/i18n';

export default function RootLayout() {
  return (
    <DomainErrorBoundary>
      <ProjectProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ProjectProvider>
    </DomainErrorBoundary>
  );
}

export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <ExpoErrorBoundary {...props} />;
}
