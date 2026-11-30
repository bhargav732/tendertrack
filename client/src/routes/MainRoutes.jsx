import { lazy } from 'react';
import { Navigate } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import { RequireAuth, AdminOnly } from './guards';

// pages (lazy loaded - each page is downloaded only when first opened)
const Dashboard = Loadable(lazy(() => import('pages/dashboard')));
const TenderList = Loadable(lazy(() => import('pages/tenders/TenderList')));
const TenderDetail = Loadable(lazy(() => import('pages/tenders/TenderDetail')));
const DocumentList = Loadable(lazy(() => import('pages/documents/DocumentList')));
const DeadlineCalendar = Loadable(lazy(() => import('pages/calendar/DeadlineCalendar')));
const ReviewQueue = Loadable(lazy(() => import('pages/review/ReviewQueue')));
const UserList = Loadable(lazy(() => import('pages/users/UserList')));
const ActivityPage = Loadable(lazy(() => import('pages/activity/ActivityPage')));
const Profile = Loadable(lazy(() => import('pages/profile/Profile')));

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  element: (
    <RequireAuth>
      <DashboardLayout />
    </RequireAuth>
  ),
  children: [
    { index: true, element: <Navigate to="/dashboard" replace /> },
    { path: 'dashboard', element: <Dashboard /> },
    { path: 'tenders', element: <TenderList /> },
    { path: 'tenders/:id', element: <TenderDetail /> },
    { path: 'documents', element: <DocumentList /> },
    { path: 'calendar', element: <DeadlineCalendar /> },
    { path: 'activity', element: <ActivityPage /> },
    { path: 'profile', element: <Profile /> },
    {
      path: 'review',
      element: (
        <AdminOnly>
          <ReviewQueue />
        </AdminOnly>
      )
    },
    {
      path: 'users',
      element: (
        <AdminOnly>
          <UserList />
        </AdminOnly>
      )
    }
  ]
};

export default MainRoutes;
