import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  addInterview,
  addTask,
  createApplication,
  deleteApplication,
  deleteInterview,
  deleteTask,
  getApplication,
  updateApplication,
  updateApplicationStatus,
  updateInterview,
  updateTask,
} from './api/applicationApi';
import { ApplicationDetailDrawer } from './components/applications/ApplicationDetailDrawer';
import { ApplicationFormModal } from './components/applications/ApplicationFormModal';
import { ToastProvider, useToast } from './components/common/Toast';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { SchedulePage } from './pages/SchedulePage';

function WorkspaceRoutes() {
  const { notify } = useToast();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [defaultStage, setDefaultStage] = useState('Applied');
  const [editingApp, setEditingApp] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleOpenQuickAdd = (stage = 'Applied') => {
    setEditingApp(null);
    setDefaultStage(typeof stage === 'string' ? stage : 'Applied');
    setFormOpen(true);
  };

  const handleOpenEdit = (application) => {
    setEditingApp(application);
    setFormOpen(true);
  };

  const handleOpenApplicationById = async (applicationId) => {
    try {
      const data = await getApplication(applicationId);
      setSelectedApp(data.application);
    } catch (err) {
      notify(err.message || 'Unable to load application details.', 'error');
    }
  };

  const handleSaveApplication = async (payload, applicationId) => {
    if (applicationId) {
      const data = await updateApplication(applicationId, payload);
      setSelectedApp(data.application);
      notify(`Updated ${data.application.company}.`, 'success');
    } else {
      const data = await createApplication(payload);
      notify(`Added ${data.application.company} to ${data.application.status}.`, 'success');
    }
    triggerRefresh();
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const data = await updateApplicationStatus(applicationId, newStatus);
      if (selectedApp?.id === applicationId) {
        setSelectedApp(data.application);
      }
      notify(`Moved ${data.application.company} to ${newStatus}.`, 'success');
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to update application stage.', 'error');
      throw err;
    }
  };

  const handleDeleteApplication = async (application) => {
    try {
      await deleteApplication(application.id);
      if (selectedApp?.id === application.id) {
        setSelectedApp(null);
      }
      notify(`Deleted ${application.company} (${application.roleTitle}).`, 'info');
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to delete application.', 'error');
    }
  };

  const handleAddInterview = async (applicationId, payload) => {
    const data = await addInterview(applicationId, payload);
    setSelectedApp(data.application);
    notify('Interview round scheduled.', 'success');
    triggerRefresh();
  };

  const handleUpdateInterview = async (applicationId, interviewId, payload) => {
    try {
      const data = await updateInterview(applicationId, interviewId, payload);
      if (selectedApp?.id === applicationId) {
        setSelectedApp(data.application);
      }
      notify('Interview status updated.', 'success');
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to update interview.', 'error');
    }
  };

  const handleDeleteInterview = async (applicationId, interviewId) => {
    try {
      const data = await deleteInterview(applicationId, interviewId);
      setSelectedApp(data.application);
      notify('Interview round removed.', 'info');
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to remove interview.', 'error');
    }
  };

  const handleAddTask = async (applicationId, payload) => {
    try {
      const data = await addTask(applicationId, payload);
      setSelectedApp(data.application);
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to add checklist item.', 'error');
    }
  };

  const handleToggleTask = async (applicationId, taskId, completed) => {
    try {
      const data = await updateTask(applicationId, taskId, { completed });
      setSelectedApp(data.application);
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to update task.', 'error');
    }
  };

  const handleDeleteTask = async (applicationId, taskId) => {
    try {
      const data = await deleteTask(applicationId, taskId);
      setSelectedApp(data.application);
      triggerRefresh();
    } catch (err) {
      notify(err.message || 'Unable to remove task.', 'error');
    }
  };

  return (
    <>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell onQuickAdd={handleOpenQuickAdd} onDataChanged={triggerRefresh} />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <DashboardPage
                refreshTrigger={refreshTrigger}
                onQuickAdd={handleOpenQuickAdd}
                onOpenApplicationById={handleOpenApplicationById}
              />
            }
          />
          <Route
            path="applications"
            element={
              <ApplicationsPage
                refreshTrigger={refreshTrigger}
                onQuickAdd={handleOpenQuickAdd}
                onSelectApplication={setSelectedApp}
                onStatusChange={handleStatusChange}
                onDeleteApplication={handleDeleteApplication}
              />
            }
          />
          <Route
            path="schedule"
            element={
              <SchedulePage
                refreshTrigger={refreshTrigger}
                onOpenApplicationById={handleOpenApplicationById}
                onCompleteInterview={(applicationId, interviewId) =>
                  handleUpdateInterview(applicationId, interviewId, { status: 'Completed' })
                }
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ApplicationFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        initialData={editingApp}
        defaultStatus={defaultStage}
        onSubmit={handleSaveApplication}
      />

      <ApplicationDetailDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteApplication}
        onStatusChange={handleStatusChange}
        onAddInterview={handleAddInterview}
        onUpdateInterview={handleUpdateInterview}
        onDeleteInterview={handleDeleteInterview}
        onAddTask={handleAddTask}
        onToggleTask={handleToggleTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <WorkspaceRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
