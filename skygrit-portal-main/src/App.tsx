import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import ToastProvider from './components/ToastProvider'
import Login from './pages/Login'
import Requests from './pages/Requests'
import RequestDetails from './pages/RequestDetails'
import Clients from './pages/Clients'
import ClientForm from './pages/ClientForm'
import ClientDetails from './pages/ClientDetails'
import ClientWorkflow from './pages/ClientWorkflow'
import Approvals from './pages/Approvals'
import BusinessUnits from './pages/BusinessUnits'
import Policies, { NewPolicy } from './pages/Policies'
import UpgradeSetup from './pages/UpgradeSetup'
import Notifications from './pages/Notifications'
import { ChannelForm, InstantNotification, TemplateDetails, TemplateForm, TriggerForm } from './pages/NotificationForms'
import Reports from './pages/Reports'
import Users from './pages/Users'
import Roles from './pages/Roles'
import Audit from './pages/Audit'
import NotReady from './pages/NotReady'

function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/requests/:id" element={<RequestDetails />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/new" element={<ClientForm />} />
          <Route path="/clients/units" element={<BusinessUnits />} />
          <Route path="/clients/approvals" element={<Approvals />} />
          <Route path="/clients/:id" element={<ClientDetails />} />
          <Route path="/clients/:id/edit" element={<ClientForm />} />
          <Route path="/clients/:id/workflow" element={<ClientWorkflow />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/policies/new" element={<NewPolicy />} />
          <Route path="/policies/upgrade" element={<UpgradeSetup />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/notifications/instant" element={<InstantNotification />} />
          <Route path="/notifications/templates/new" element={<TemplateForm />} />
          <Route path="/notifications/templates/:id" element={<TemplateDetails />} />
          <Route path="/notifications/templates/:id/edit" element={<TemplateForm />} />
          <Route path="/notifications/triggers/new" element={<TriggerForm />} />
          <Route path="/notifications/triggers/:id/edit" element={<TriggerForm />} />
          <Route path="/notifications/channels/:id" element={<ChannelForm />} />
          <Route path="/notifications/:view" element={<Notifications />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/:tab" element={<Reports />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/roles" element={<Roles />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/help" element={<NotReady title="Help & Support" />} />
          <Route path="/manual" element={<NotReady title="User Manual" />} />
          <Route path="/settings" element={<NotReady title="Settings" />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
